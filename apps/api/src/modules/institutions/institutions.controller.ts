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
  UseGuards,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import type {
  InstitutionProgram,
  UpsertInstitutionProgramInput,
  CourseDetail,
  CourseSummary,
  CreateInstitutionEnquiryInput,
  InstitutionDetail,
  InstitutionEnquiry,
  InstitutionEnquiryListResponse,
  InstitutionListResponse,
  InstitutionPartnerProfile,
  InstitutionSummary,
  RespondInstitutionEnquiryInput,
  UpdateInstitutionProfileInput,
} from '@applyfields/types';
import { ZodPipe } from '../../common/zod.pipe.js';
import {
  AuthGuard,
  OptionalAuthGuard,
  type AuthenticatedRequest,
  type MaybeUserRequest,
} from '../auth/auth.guard.js';
import {
  courseListQuerySchema,
  createInstitutionEnquirySchema,
  institutionListQuerySchema,
  InstitutionsService,
  respondInstitutionEnquirySchema,
  type CourseListQuery,
  type InstitutionListQuery,
  updateInstitutionProfileSchema,
  upsertInstitutionProgramSchema,
} from './institutions.service.js';

// Our own college data: same scraper-sized limit as the opportunities catalogue.
@Throttle({ default: { limit: 120, ttl: 60_000 } })
@Controller('career')
export class InstitutionsController {
  constructor(private readonly institutionsService: InstitutionsService) {}

  // Courses
  @Get('courses')
  async listCourses(
    @Query(new ZodPipe(courseListQuerySchema)) query: CourseListQuery,
  ): Promise<CourseSummary[]> {
    return this.institutionsService.listCourses(query);
  }

  @Get('courses/:slug')
  async getCourseBySlug(@Param('slug') slug: string): Promise<CourseDetail> {
    return this.institutionsService.getCourseBySlug(slug);
  }

  // Colleges
  @Get('colleges')
  async listInstitutions(
    @Query(new ZodPipe(institutionListQuerySchema)) query: InstitutionListQuery,
  ): Promise<InstitutionListResponse> {
    return this.institutionsService.listInstitutions(query);
  }

  /** Every published college slug, for the web sitemap (one call instead of paging 100 at a time). */
  @Get('colleges/slugs')
  async listInstitutionSlugs(): Promise<string[]> {
    return this.institutionsService.listPublishedSlugs();
  }

  @Get('colleges/compare')
  async compareInstitutions(
    @Query('slugs') slugs?: string,
    @Query('ids') ids?: string,
  ): Promise<InstitutionDetail[]> {
    const raw = slugs || ids || '';
    const targets = raw.split(',').map((s) => s.trim()).filter(Boolean);
    return this.institutionsService.compareInstitutions(targets);
  }

  // Student Inquiries (Citizen self-service)
  @Get('colleges/my-enquiries')
  @UseGuards(AuthGuard)
  async listMyEnquiries(
    @Req() req: AuthenticatedRequest,
  ): Promise<InstitutionEnquiryListResponse> {
    return this.institutionsService.listUserEnquiries(req.user.userId);
  }

  // Partner College Desk
  @Get('colleges/partner/desk')
  @UseGuards(AuthGuard)
  async getPartnerDesk(
    @Req() req: AuthenticatedRequest,
  ): Promise<InstitutionPartnerProfile> {
    return this.institutionsService.getPartnerInstitutionDesk(req.user.userId);
  }

  @Patch('colleges/partner/desk')
  @UseGuards(AuthGuard)
  async updatePartnerDesk(
    @Req() req: AuthenticatedRequest,
    @Body(new ZodPipe(updateInstitutionProfileSchema)) body: UpdateInstitutionProfileInput,
  ): Promise<InstitutionPartnerProfile> {
    return this.institutionsService.updatePartnerInstitutionDesk(req.user.userId, body);
  }

  // Programs the college offers (institution_courses). Scoped to the member's own college.
  @Get('colleges/partner/programs')
  @UseGuards(AuthGuard)
  async listPartnerPrograms(@Req() req: AuthenticatedRequest): Promise<InstitutionProgram[]> {
    return this.institutionsService.listPartnerPrograms(req.user.userId);
  }

  @Put('colleges/partner/programs/:courseId')
  @UseGuards(AuthGuard)
  async upsertPartnerProgram(
    @Req() req: AuthenticatedRequest,
    @Param('courseId') courseId: string,
    @Body(new ZodPipe(upsertInstitutionProgramSchema)) body: UpsertInstitutionProgramInput,
  ): Promise<InstitutionProgram> {
    return this.institutionsService.upsertPartnerProgram(req.user.userId, courseId, body);
  }

  @Delete('colleges/partner/programs/:courseId')
  @UseGuards(AuthGuard)
  async removePartnerProgram(
    @Req() req: AuthenticatedRequest,
    @Param('courseId') courseId: string,
  ): Promise<{ removed: boolean }> {
    return this.institutionsService.removePartnerProgram(req.user.userId, courseId);
  }

  @Get('colleges/partner/enquiries')
  @UseGuards(AuthGuard)
  async listPartnerEnquiries(
    @Req() req: AuthenticatedRequest,
    @Query('status') status?: string,
  ): Promise<InstitutionEnquiryListResponse> {
    return this.institutionsService.listPartnerEnquiries(req.user.userId, status);
  }

  @Patch('colleges/partner/enquiries/:id')
  @UseGuards(AuthGuard)
  async respondToPartnerEnquiry(
    @Req() req: AuthenticatedRequest,
    @Param('id') enquiryId: string,
    @Body(new ZodPipe(respondInstitutionEnquirySchema)) body: RespondInstitutionEnquiryInput,
  ): Promise<InstitutionEnquiry> {
    return this.institutionsService.respondToPartnerEnquiry(req.user.userId, enquiryId, body);
  }

  // College detail by slug
  @Get('colleges/:slug')
  async getInstitutionBySlug(
    @Param('slug') slug: string,
  ): Promise<InstitutionDetail> {
    return this.institutionsService.getInstitutionBySlug(slug);
  }

  // Submit Admission Enquiry to College Desk. Open to guests, and each one alerts + emails the
  // desk, so 10 an hour per caller (the throttler keys on clientIp(), not Render's Cloudflare req.ip).
  @Post('colleges/:slug/enquiries')
  @Throttle({ default: { limit: 10, ttl: 60 * 60_000 } })
  @UseGuards(OptionalAuthGuard)
  async createEnquiry(
    @Param('slug') slug: string,
    @Req() req: MaybeUserRequest,
    @Body(new ZodPipe(createInstitutionEnquirySchema)) body: CreateInstitutionEnquiryInput,
  ): Promise<InstitutionEnquiry> {
    const userId = req.user?.userId ?? null;
    return this.institutionsService.createEnquiry(slug, userId, body);
  }
}
