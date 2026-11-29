import { describe, expect, it, vi } from 'vitest';
import { LocationsService, likePrefix, saveAddressSchema } from './locations.service.js';

describe('locations', () => {
  it('escapes LIKE wildcards so typed % and _ match literally', () => {
    expect(likePrefix('Ameer')).toBe('ameer%');
    expect(likePrefix('50%_0')).toBe(String.raw`50\%\_0%`);
  });

  it('skips the database for too-short or too-long input', async () => {
    const prisma = { $queryRaw: vi.fn() };
    const svc = new LocationsService(prisma as never);
    expect(await svc.search('a')).toEqual([]);
    expect(await svc.search('1234567')).toEqual([]);
    expect(prisma.$queryRaw).not.toHaveBeenCalled();
  });

  it('only accepts addresses inside India with a 6-digit PIN', () => {
    const ok = { label: 'Home', area: 'Begumpet', pincode: '500016', lat: 17.44, lng: 78.47 };
    expect(saveAddressSchema.safeParse(ok).success).toBe(true);
    expect(saveAddressSchema.safeParse({ ...ok, lat: 51.5, lng: -0.1 }).success).toBe(false);
    expect(saveAddressSchema.safeParse({ ...ok, pincode: '5000' }).success).toBe(false);
    expect(saveAddressSchema.safeParse({ ...ok, label: '  ' }).success).toBe(false);
  });
});
