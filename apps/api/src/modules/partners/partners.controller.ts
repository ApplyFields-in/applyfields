import type { Response } from 'express';
import { contentDisposition } from '../../common/content-disposition.js';
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Put,
  Query,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import type {
  AvailableSlotsResponse,
  CreateSlotOverrideInput,
  HolidayOverride,
  PartnerDetail,
  PartnerEarningsSummary,
  PartnerDirectoryQuery,
  PartnerDirectoryResponse,
  PartnerDocumentSummary,
  PartnerRegistrationInput,
  PartnerScheduleMatrix,
  PartnerServiceDetail,
  PartnerServiceInput,
  PartnerTaxInput,
  PartnerTaxResponse,
  PartnerUpdateInput,
  UpdatePartnerScheduleInput,
} from '@applyfields/types';
import { ZodPipe } from '../../common/zod.pipe.js';
import {
  AuthGuard,
  OptionalAuthGuard,
  type AuthenticatedRequest,
  type MaybeUserRequest,
} from '../auth/auth.guard.js';
import { CacheService } from '../../common/cache.service.js';
import {
  createSlotOverrideSchema,
  partnerDirectoryQuerySchema,
  partnerDocumentUploadSchema,
  type PartnerDocumentUploadInput,
  partnerRegisterSchema,
  partnerServiceInputSchema,
  PartnersService,
  partnerTaxSchema,
  partnerUpdateSchema,
  updatePartnerScheduleSchema,
} from './partners.service.js';

@Controller('partners')
export class PartnersController {
  constructor(
    private readonly partnersService: PartnersService,
    private readonly cache: CacheService,
  ) {}

  // =========================================================================
  // PUBLIC DIRECTORY & SEARCH
  // =========================================================================

  @Get('directory')
  async listDirectory(
    @Query(new ZodPipe(partnerDirectoryQuerySchema))
    query: PartnerDirectoryQuery,
  ): Promise<PartnerDirectoryResponse> {
    // Every GPS fix is a new key and CacheService never sweeps, so "nearest" goes straight to the DB.
    if (query.lat !== undefined && query.lng !== undefined) {
      return this.partnersService.listDirectory(query);
    }
    const key = `partners:dir:${JSON.stringify(query)}`;
    return this.cache.wrap(key, 30, async () => {
      return this.partnersService.listDirectory(query);
    });
  }

  // =========================================================================
  // PARTNER SELF-SERVICE (PROTECTED)
  // =========================================================================

  @Post('register')
  @UseGuards(OptionalAuthGuard)
  async register(
    @Req() req: MaybeUserRequest,
    @Body(new ZodPipe(partnerRegisterSchema)) body: PartnerRegistrationInput,
  ): Promise<PartnerDetail> {
    const userId = req.user?.userId ?? null;
    return this.partnersService.register(userId, body);
  }

  @Get('me')
  @UseGuards(AuthGuard)
  async getMyPartner(@Req() req: AuthenticatedRequest): Promise<PartnerDetail> {
    return this.partnersService.getPartnerForUser(req.user.userId);
  }

  @Get('me/earnings')
  @UseGuards(AuthGuard)
  async getMyEarnings(@Req() req: AuthenticatedRequest): Promise<PartnerEarningsSummary> {
    return this.partnersService.getEarnings(req.user.userId);
  }

  @Patch('me')
  @UseGuards(AuthGuard)
  async updateMyPartner(
    @Req() req: AuthenticatedRequest,
    @Body(new ZodPipe(partnerUpdateSchema)) body: PartnerUpdateInput,
  ): Promise<PartnerDetail> {
    return this.partnersService.updateProfile(req.user.userId, body);
  }

  /** PAN, GST and bank details (owner only; the account number comes back as its last 4 digits). */
  @Get('me/tax')
  @UseGuards(AuthGuard)
  async getMyTax(@Req() req: AuthenticatedRequest): Promise<PartnerTaxResponse> {
    return this.partnersService.getTax(req.user.userId);
  }

  @Put('me/tax')
  @UseGuards(AuthGuard)
  async saveMyTax(
    @Req() req: AuthenticatedRequest,
    @Body(new ZodPipe(partnerTaxSchema)) body: PartnerTaxInput,
  ): Promise<PartnerTaxResponse> {
    return this.partnersService.saveTax(req.user.userId, body);
  }

  @Get('me/services')
  @UseGuards(AuthGuard)
  async listMyServices(
    @Req() req: AuthenticatedRequest,
  ): Promise<PartnerServiceDetail[]> {
    return this.partnersService.listServices(req.user.userId);
  }

  @Post('me/services')
  @UseGuards(AuthGuard)
  async addMyService(
    @Req() req: AuthenticatedRequest,
    @Body(new ZodPipe(partnerServiceInputSchema)) body: PartnerServiceInput,
  ): Promise<PartnerServiceDetail> {
    return this.partnersService.addService(req.user.userId, body);
  }

  @Patch('me/services/:id')
  @UseGuards(AuthGuard)
  async updateMyService(
    @Req() req: AuthenticatedRequest,
    @Param('id') serviceId: string,
    @Body(new ZodPipe(partnerServiceInputSchema.partial()))
    body: Partial<PartnerServiceInput>,
  ): Promise<PartnerServiceDetail> {
    return this.partnersService.updateService(req.user.userId, serviceId, body);
  }

  @Delete('me/services/:id')
  @UseGuards(AuthGuard)
  async deleteMyService(
    @Req() req: AuthenticatedRequest,
    @Param('id') serviceId: string,
  ): Promise<{ success: boolean }> {
    return this.partnersService.deleteService(req.user.userId, serviceId);
  }

  /** Colleges: download the authorisation letter to sign, stamp and upload as principal_authorization_letter. */
  @Get('me/authorization-letter')
  @UseGuards(AuthGuard)
  async authorizationLetter(@Req() req: AuthenticatedRequest, @Res() res: Response) {
    const { pdf, slug } = await this.partnersService.authorizationLetter(req.user.userId);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', contentDisposition('attachment', `ApplyFields-authorisation-letter-${slug}.pdf`));
    res.setHeader('Cache-Control', 'no-store');
    return res.send(Buffer.from(pdf));
  }

  @Post('me/documents')
  @UseGuards(AuthGuard)
  async uploadDocument(
    @Req() req: AuthenticatedRequest,
    @Body(new ZodPipe(partnerDocumentUploadSchema)) body: PartnerDocumentUploadInput,
  ): Promise<PartnerDocumentSummary> {
    return this.partnersService.uploadDocument(req.user.userId, body);
  }

  // =========================================================================
  // SCHEDULE & SLOT RESERVATION (Session 18)
  // =========================================================================

  @Get('me/schedule')
  @UseGuards(AuthGuard)
  async getMySchedule(
    @Req() req: AuthenticatedRequest,
  ): Promise<PartnerScheduleMatrix> {
    return this.partnersService.getScheduleForUser(req.user.userId);
  }

  @Put('me/schedule')
  @UseGuards(AuthGuard)
  async updateMySchedule(
    @Req() req: AuthenticatedRequest,
    @Body(new ZodPipe(updatePartnerScheduleSchema))
    body: UpdatePartnerScheduleInput,
  ): Promise<PartnerScheduleMatrix> {
    return this.partnersService.updateSchedule(req.user.userId, body);
  }

  @Post('me/overrides')
  @UseGuards(AuthGuard)
  async addMyOverride(
    @Req() req: AuthenticatedRequest,
    @Body(new ZodPipe(createSlotOverrideSchema)) body: CreateSlotOverrideInput,
  ): Promise<HolidayOverride> {
    return this.partnersService.addOverride(req.user.userId, body);
  }

  @Delete('me/overrides/:id')
  @UseGuards(AuthGuard)
  async deleteMyOverride(
    @Req() req: AuthenticatedRequest,
    @Param('id') overrideId: string,
  ): Promise<{ success: boolean }> {
    return this.partnersService.removeOverride(req.user.userId, overrideId);
  }

  @Get(':id/available-slots')
  async getAvailableSlots(
    @Param('id') partnerIdOrSlug: string,
    @Query('date') date: string,
  ): Promise<AvailableSlotsResponse> {
    return this.partnersService.getAvailableSlots(partnerIdOrSlug, date);
  }

  // =========================================================================
  // PUBLIC PROFILE BY SLUG (Must be after specific routes like /directory, /me)
  // =========================================================================

  @Get(':slug')
  async getBySlug(@Param('slug') slug: string): Promise<PartnerDetail> {
    const key = `partners:slug:${slug}`;
    return this.cache.wrap(key, 60, async () => {
      return this.partnersService.getBySlug(slug);
    });
  }
}
