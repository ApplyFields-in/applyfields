import { contentDisposition } from '../../common/content-disposition.js';
import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Query,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Response } from 'express';
import type {
  AdminPartnerListResponse,
  AdminPartnerServiceVerifyInput,
  AdminPartnerVerifyInput,
  PartnerDetail,
  PartnerDocumentSummary,
  PartnerServiceDetail,
  PartnerTaxResponse,
} from '@applyfields/types';
import { ActorId, StaffMember, type StaffUser } from '../../common/actor.js';
import { hasStaffPermission, Roles } from '../../common/roles.decorator.js';
import { StaffGuard } from '../../common/staff.guard.js';
import { ZodPipe } from '../../common/zod.pipe.js';
import {
  partnerServicesVerifySchema,
  partnerVerifySchema,
  PartnersService,
} from './partners.service.js';

@Controller('admin/partners')
@UseGuards(StaffGuard)
@Roles('support')
export class PartnersAdminController {
  constructor(private readonly partnersService: PartnersService) {}

  @Get()
  async listPartners(
    @Query('status') status?: string,
    @Query('type') type?: string,
    @Query('q') q?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('services') services?: string,
  ): Promise<AdminPartnerListResponse> {
    return this.partnersService.adminListPartners({
      status,
      type,
      q,
      services,
      page: page ? parseInt(page, 10) : 1,
      limit: limit ? parseInt(limit, 10) : 20,
    });
  }

  @Get(':id')
  async getPartner(@Param('id') partnerId: string): Promise<PartnerDetail> {
    return this.partnersService.adminGetPartner(partnerId);
  }

  /** PAN, GST and bank details. Only admins get the full account number: they make the payouts. */
  @Get(':id/tax')
  async getPartnerTax(
    @Param('id') partnerId: string,
    @StaffMember() staff: StaffUser,
  ): Promise<PartnerTaxResponse> {
    return this.partnersService.adminGetTax(partnerId, hasStaffPermission(staff.roles, ['admin']));
  }

  @Patch(':id/services/verify')
  async verifyServices(
    @Param('id') partnerId: string,
    @ActorId() reviewerId: string,
    @Body(new ZodPipe(partnerServicesVerifySchema)) body: AdminPartnerServiceVerifyInput,
  ): Promise<PartnerServiceDetail[]> {
    return this.partnersService.adminVerifyServices(partnerId, reviewerId, body);
  }

  @Get('documents/:id/file')
  async streamDocumentFile(
    @Param('id') documentId: string,
    @Res() res: Response,
  ) {
    const file = await this.partnersService.getPartnerDocumentFile(documentId);
    res.setHeader('Content-Type', file.mimeType);
    res.setHeader('Content-Disposition', contentDisposition('inline', file.fileName));
    res.setHeader('Cache-Control', 'no-store');
    return res.send(file.buffer);
  }

  @Patch('documents/:id/verify')
  async verifyDocument(
    @Param('id') documentId: string,
    @ActorId() reviewerId: string,
    @Body() body: { status: 'verified' | 'rejected'; reviewer_note?: string },
  ): Promise<PartnerDocumentSummary> {
    return this.partnersService.adminVerifyDocument(
      documentId,
      reviewerId,
      body.status,
      body.reviewer_note,
    );
  }

  @Patch(':id/verify')
  async verifyPartner(
    @Param('id') partnerId: string,
    @ActorId() reviewerId: string,
    @Body(new ZodPipe(partnerVerifySchema)) body: AdminPartnerVerifyInput,
  ): Promise<PartnerDetail> {
    return this.partnersService.adminVerifyPartner(partnerId, reviewerId, body);
  }
}
