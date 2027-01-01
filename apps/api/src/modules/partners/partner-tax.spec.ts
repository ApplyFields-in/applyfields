import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { VaultService } from '../../common/vault.service.js';
import { BookingsService } from '../bookings/bookings.service.js';
import { cleanPartnerTax, gstinValid, parsePinCodes, partnerTaxProblem } from './partner-tax.js';
import { partnerServicesVerifySchema, PartnersService, partnerUpdateSchema } from './partners.service.js';

const good = {
  pan: 'aapfu 0939f',
  gst_registered: true,
  gstin: '27AAPFU0939F1ZV',
  account_holder: ' Sri Sai Centre ',
  ifsc: 'sbin0001234',
  bank_account: '1234 5678 9012',
};
const problem = (over: object, saved = false) => partnerTaxProblem(cleanPartnerTax({ ...good, ...over }), saved);

/** Prisma stand-in: $transaction([...]) as Prisma does it. */
const prismaWith = (over: object): any => ({
  $transaction: vi.fn(async (ops: any) => (typeof ops === 'function' ? ops({}) : Promise.all(ops))),
  audit_logs: { create: vi.fn(async () => ({})) },
  partner_members: {
    findFirst: vi.fn(async () => ({ partner_id: 'p1', role: 'owner' })),
    findMany: vi.fn(async () => [{ user_id: 'u1' }]),
  },
  ...over,
});

describe('tax details', () => {
  it('API copy is the shared file, word for word', () => {
    const read = (p: string) => readFileSync(new URL(p, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
    const shared = read('../../../../../packages/types/src/partner-tax.ts');
    expect(read('./partner-tax.ts').split('\n').slice(2).join('\n')).toBe(shared);
  });

  it('checks PAN, GSTIN check character, bank account and IFSC', () => {
    expect(gstinValid('27AAPFU0939F1ZV')).toBe(true);
    expect(gstinValid('27AAPFU0939F1ZW')).toBe(false);
    expect(problem({})).toBeNull();
    expect(problem({ pan: 'AAPXU0939F' })).toMatch(/PAN/); // X is not a holder type
    expect(problem({ gstin: undefined })).toMatch(/GSTIN/);
    expect(problem({ gstin: '27AAPFU0939F1ZW' })).toMatch(/GSTIN/);
    expect(problem({ pan: 'ABCPE1234F' })).toMatch(/different PAN/);
    expect(problem({ pan: 'ABCPE1234F', gst_registered: false })).toBeNull(); // GSTIN ignored when not registered
    expect(problem({ ifsc: 'SBIN1001234' })).toMatch(/IFSC/);
    expect(problem({ bank_account: '12345' })).toMatch(/9 to 18/);
    expect(problem({ bank_account: '' })).toMatch(/account number/);
    expect(problem({ bank_account: '' }, true)).toBeNull(); // keeps the saved one
  });

  it('stores the account encrypted, returns only the last 4, and keeps it when an update leaves it out', async () => {
    let row: any = null;
    const prisma = prismaWith({
      partner_tax_details: {
        findUnique: vi.fn(async () => row),
        upsert: vi.fn(async ({ create, update }: any) => (row = { ...(row ?? create), ...(row && update), updated_at: new Date() })),
      },
    });
    const alert = vi.fn(async () => 1);
    const service = new PartnersService(prisma, undefined, { notifyStaff: alert } as any, new VaultService(Buffer.alloc(32, 7)));

    const first = await service.saveTax('u1', good);
    expect(first.details).toMatchObject({ pan: 'AAPFU0939F', account_holder: 'Sri Sai Centre', bank_account_last4: '9012' });
    expect(first.details).not.toHaveProperty('bank_account');
    expect(Buffer.from(row.bank_account_enc).toString('utf8')).not.toContain('123456789012');
    expect(alert).not.toHaveBeenCalled(); // first time is sign-up, not a change

    await service.saveTax('u1', { ...good, ifsc: 'HDFC0000001', bank_account: undefined });
    expect(alert).toHaveBeenCalledTimes(1);
    expect((await service.adminGetTax('p1', true)).details).toMatchObject({ ifsc: 'HDFC0000001', bank_account: '123456789012' });
    expect((await service.adminGetTax('p1', false)).details).not.toHaveProperty('bank_account');
    expect(JSON.stringify(prisma.audit_logs.create.mock.calls)).not.toContain('9012'); // no values in the log
  });

  it('counter staff cannot see or change bank details', async () => {
    const prisma = prismaWith({ partner_members: { findFirst: vi.fn(async () => ({ partner_id: 'p1', role: 'staff' })) } });
    const service = new PartnersService(prisma);
    await expect(service.getTax('u2')).rejects.toThrow('owner');
    await expect(service.saveTax('u2', good)).rejects.toThrow('owner');
  });
});

describe('service approval', () => {
  const live = { is_active: true, approval_status: 'verified' };

  it('the public directory only uses approved, switched-on services', async () => {
    const findMany = vi.fn(async (_: any) => []);
    const service = new PartnersService({ partners: { count: vi.fn(async () => 0), findMany } } as any);
    await service.listDirectory({ q: 'pan', service: 'pan' });
    const args = findMany.mock.calls[0][0];
    expect(args.include.partner_services.where).toEqual(live);
    expect(args.where.partner_services.some).toMatchObject(live);
    expect(args.where.OR.find((o: any) => o.partner_services).partner_services.some).toMatchObject(live);
  });

  it.each([
    ['new name', 'verified', { name: 'Passport' }, true],
    ['new price only', 'verified', { name: 'PAN card', charge_paise: 900 }, false],
    ['corrected description after a rejection', 'rejected', { description: 'Form 49A' }, true],
    ['paused', 'rejected', { is_active: false }, false],
  ])('%s → back to review: %s', async (_, approval_status, input, back) => {
    const update = vi.fn(async ({ data }: any) => ({ id: 's1', ...data }));
    const service = new PartnersService(
      prismaWith({
        partner_services: {
          findUnique: vi.fn(async () => ({ id: 's1', partner_id: 'p1', name: 'PAN card', description: null, approval_status })),
          update,
        },
      }),
    );
    await service.updateService('u1', 's1', input);
    expect(update.mock.calls[0][0].data.approval_status).toBe(back ? 'pending' : undefined);
  });

  it('staff: a rejection needs a reason, and only this centre’s services can be reviewed', async () => {
    const id = 'aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee';
    expect(partnerServicesVerifySchema.safeParse({ service_ids: [id], status: 'rejected' }).success).toBe(false);
    expect(partnerServicesVerifySchema.safeParse({ service_ids: [id], status: 'verified' }).success).toBe(true);

    const updateMany = vi.fn(async (_: any) => ({ count: 1 }));
    const prisma = prismaWith({
      partners: { findUnique: vi.fn(async () => ({ business_name: 'X', verification_status: 'verified', partner_services: [{ id, name: 'PAN' }] })) },
      partner_services: { updateMany, findMany: vi.fn(async () => []) },
    });
    const service = new PartnersService(prisma);
    await expect(service.adminVerifyServices('p1', 'staff', { service_ids: ['other'], status: 'verified' })).rejects.toThrow('no longer');
    expect(updateMany).not.toHaveBeenCalled();
    await service.adminVerifyServices('p1', 'staff', { service_ids: [id], status: 'verified' });
    expect(updateMany.mock.calls[0][0]).toMatchObject({ where: { partner_id: 'p1' }, data: { approval_status: 'verified', approval_note: null } });
  });

  it('booking refuses a service that is not approved, switched on and this centre’s own', async () => {
    const findMany = vi.fn(async (_: any) => []);
    const service = new BookingsService({
      partners: { findUnique: vi.fn(async () => ({ id: 'p1', verification_status: 'verified', is_listed: true })) },
      partner_services: { findMany },
    } as any);
    await expect(service.createBooking('u1', { partner_id: 'p1', partner_service_id: 's1' })).rejects.toThrow('not available');
    expect(findMany.mock.calls[0][0].where).toEqual({ id: { in: ['s1'] }, partner_id: 'p1', ...live });
  });
});

describe('PIN search', () => {
  it('finds a centre by its own PIN or one it serves, together with a text search', async () => {
    const findMany = vi.fn(async (_: any) => []);
    const service = new PartnersService({ partners: { count: vi.fn(async () => 0), findMany } } as any);
    await service.listDirectory({ pincode: '500038', q: '500038' });
    const { where } = findMany.mock.calls[0][0];
    expect(where.AND).toEqual([{ OR: [{ pincode: '500038' }, { service_areas: { has: '500038' } }] }]);
    expect(where.OR).toContainEqual({ service_areas: { has: '500038' } });
  });

  it('served areas are PIN codes, once each', () => {
    expect(partnerUpdateSchema.parse({ service_areas: ['500038', '500038', '500072'] }).service_areas).toEqual(['500038', '500072']);
    expect(partnerUpdateSchema.safeParse({ service_areas: ['Ameerpet'] }).success).toBe(false);
    expect(parsePinCodes('500016, 500038 500016')).toEqual(['500016', '500038']);
    expect(parsePinCodes('50001')).toBeNull();
    expect(parsePinCodes('')).toEqual([]);
  });
});
