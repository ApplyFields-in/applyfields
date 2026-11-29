import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { z } from 'zod';
import type { LocationPlace, SavedAddress } from '@applyfields/types';
import { PrismaService } from '../../prisma/prisma.service.js';

/** Saved addresses a citizen can keep; enough for home, work, parents, college. */
export const MAX_ADDRESSES = 10;

// India's bounding box: rejects junk coordinates without needing a geocoder.
const lat = z.coerce.number().min(6).max(38);
const lng = z.coerce.number().min(68).max(98);
const text = (max: number) => z.string().trim().max(max);

export const searchQuerySchema = z.object({ q: text(60) });
export const nearestQuerySchema = z.object({ lat, lng });
export const saveAddressSchema = z.object({
  label: text(40).min(1),
  area: text(160).min(1),
  pincode: z.string().regex(/^\d{6}$/).nullish(),
  district: text(80).nullish(),
  state: text(80).nullish(),
  lat,
  lng,
});

type PlaceRow = { pincode: string; place: string; district: string | null; state: string | null; latitude: unknown; longitude: unknown };

const toPlace = (r: PlaceRow): LocationPlace => ({
  pincode: r.pincode,
  place: r.place,
  district: r.district,
  state: r.state,
  lat: Number(r.latitude),
  lng: Number(r.longitude),
});

/** "ameer" -> "ameer%" for a LIKE prefix match, with the user's own % and _ treated as plain text. */
export function likePrefix(term: string): string {
  return term.toLowerCase().replace(/[\\%_]/g, (c) => `\\${c}`) + '%';
}

@Injectable()
export class LocationsService {
  constructor(private readonly prisma: PrismaService) {}

  /** Places whose PIN code (digits) or name starts with what the citizen typed. */
  async search(q: string): Promise<LocationPlace[]> {
    const term = q.trim();
    if (term.length < 2) return [];
    if (/^\d+$/.test(term)) {
      if (term.length > 6) return [];
      const rows = await this.prisma.$queryRaw<PlaceRow[]>`
        select pincode, place, district, state, latitude, longitude from postal_places
        where pincode like ${likePrefix(term)} order by pincode, place limit 8`;
      return rows.map(toPlace);
    }
    const rows = await this.prisma.$queryRaw<PlaceRow[]>`
      select pincode, place, district, state, latitude, longitude from postal_places
      where lower(place) like ${likePrefix(term)} order by length(place), place, pincode limit 8`;
    return rows.map(toPlace);
  }

  /** The named place closest to a GPS point (within ~30 km), so "current location" gets an area and PIN. */
  async nearest(latitude: number, longitude: number): Promise<LocationPlace | null> {
    const box = 0.3;
    const rows = await this.prisma.$queryRaw<PlaceRow[]>`
      select pincode, place, district, state, latitude, longitude from postal_places
      where latitude between ${latitude - box} and ${latitude + box}
        and longitude between ${longitude - box} and ${longitude + box}
      order by (latitude - ${latitude})^2 + ((longitude - ${longitude}) * cos(radians(${latitude})))^2
      limit 1`;
    return rows[0] ? toPlace(rows[0]) : null;
  }

  async listAddresses(userId: string): Promise<SavedAddress[]> {
    const rows = await this.prisma.user_addresses.findMany({ where: { user_id: userId }, orderBy: { created_at: 'asc' } });
    return rows.map((r) => ({
      id: r.id,
      label: r.label,
      area: r.area,
      pincode: r.pincode,
      district: r.district,
      state: r.state,
      lat: Number(r.latitude),
      lng: Number(r.longitude),
      created_at: r.created_at.toISOString(),
    }));
  }

  async addAddress(userId: string, input: z.infer<typeof saveAddressSchema>): Promise<SavedAddress[]> {
    // ponytail: count-then-insert can race to 11 on simultaneous saves; harmless for a soft cap.
    const count = await this.prisma.user_addresses.count({ where: { user_id: userId } });
    if (count >= MAX_ADDRESSES) {
      throw new BadRequestException(`You can save up to ${MAX_ADDRESSES} addresses. Remove one to add another.`);
    }
    await this.prisma.user_addresses.create({
      data: {
        user_id: userId,
        label: input.label,
        area: input.area,
        pincode: input.pincode ?? null,
        district: input.district ?? null,
        state: input.state ?? null,
        latitude: input.lat,
        longitude: input.lng,
      },
    });
    return this.listAddresses(userId);
  }

  async removeAddress(userId: string, id: string): Promise<SavedAddress[]> {
    // Scoped to the owner, so nobody can delete someone else's address by guessing an id.
    const { count } = await this.prisma.user_addresses.deleteMany({ where: { id, user_id: userId } });
    if (!count) throw new NotFoundException('That address was not found.');
    return this.listAddresses(userId);
  }
}
