import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Post, Query, Req, UseGuards } from '@nestjs/common';
import type { z } from 'zod';
import type { LocationPlace, SavedAddress } from '@applyfields/types';
import { ZodPipe } from '../../common/zod.pipe.js';
import { AuthGuard, type AuthenticatedRequest } from '../auth/auth.guard.js';
import {
  LocationsService,
  nearestQuerySchema,
  saveAddressSchema,
  searchQuerySchema,
} from './locations.service.js';

/** Services portal "where are you?": area / PIN search, GPS -> nearest area, and saved addresses. */
@Controller()
export class LocationsController {
  constructor(private readonly locations: LocationsService) {}

  @Get('locations/search')
  search(@Query(new ZodPipe(searchQuerySchema)) query: z.infer<typeof searchQuerySchema>): Promise<LocationPlace[]> {
    return this.locations.search(query.q);
  }

  @Get('locations/nearest')
  nearest(@Query(new ZodPipe(nearestQuerySchema)) query: z.infer<typeof nearestQuerySchema>): Promise<LocationPlace | null> {
    return this.locations.nearest(query.lat, query.lng);
  }

  @Get('me/addresses')
  @UseGuards(AuthGuard)
  list(@Req() req: AuthenticatedRequest): Promise<SavedAddress[]> {
    return this.locations.listAddresses(req.user.userId);
  }

  @Post('me/addresses')
  @UseGuards(AuthGuard)
  add(
    @Req() req: AuthenticatedRequest,
    @Body(new ZodPipe(saveAddressSchema)) body: z.infer<typeof saveAddressSchema>,
  ): Promise<SavedAddress[]> {
    return this.locations.addAddress(req.user.userId, body);
  }

  @Delete('me/addresses/:id')
  @UseGuards(AuthGuard)
  remove(@Req() req: AuthenticatedRequest, @Param('id', ParseUUIDPipe) id: string): Promise<SavedAddress[]> {
    return this.locations.removeAddress(req.user.userId, id);
  }
}
