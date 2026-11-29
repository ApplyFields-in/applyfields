import {
  Body,
  Controller,
  Get,
  HttpCode,
  NotFoundException,
  Param,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { ChatbotQueryResponse } from '@applyfields/types';
import { OptionalAuthGuard, type MaybeUserRequest } from '../auth/auth.guard.js';
import { ZodPipe } from '../../common/zod.pipe.js';
import { clientIp } from '../../common/client-ip.js';
import {
  chatbotQuerySchema,
  type ChatbotQueryDto,
  chatbotFeedbackSchema,
  type ChatbotFeedbackDto,
} from './chatbot.schemas.js';
import { QueryRouterService } from './query-router.service.js';

@Controller('chatbot')
export class ChatbotController {
  constructor(private readonly routerService: QueryRouterService) {}

  /**
   * GET /api/v1/chatbot/quota
   * Returns current user quota (3 free queries/month, resets on the 1st at 12:00 AM IST; field is still named daily_limit)
   */
  @Get('quota')
  @UseGuards(OptionalAuthGuard)
  async getQuota(@Req() req: MaybeUserRequest) {
    const userId = req.user?.userId || null;
    return this.routerService.getQuota(userId, clientIp(req) || '127.0.0.1');
  }

  /**
   * GET /api/v1/chatbot/digest/:slug
   * Returns the 1-Page Structured Notification Digest for an opportunity.
   * Sub-20ms instant retrieval replacing 100-page PDF OCR/vector chunking.
   */
  @Get('digest/:slug')
  async getDigest(@Param('slug') slug: string) {
    const digest = await this.routerService.getOpportunityDigest(slug);
    if (!digest) {
      throw new NotFoundException(`Opportunity with slug '${slug}' not found`);
    }
    return digest;
  }

  /**
   * POST /api/v1/chatbot/feedback
   * Candidate rating feedback (helpful / unhelpful) with optional comments
   */
  @Post('feedback')
  @HttpCode(200)
  async recordFeedback(@Body(new ZodPipe(chatbotFeedbackSchema)) body: ChatbotFeedbackDto) {
    await this.routerService.getAnalyticsService().recordFeedback(body);
    return { ok: true, message: 'Feedback recorded successfully' };
  }

  /**
   * POST /api/v1/chatbot/query
   * Hybrid Dual-Path Query Router:
   * - Within-website queries: Fast-path deterministic SQL (<80ms, 0 LLM cost)
   * - Open-ended queries: Claude LLM synthesis over 1-Page Notification Digest
   * - Free users: Enforces 3 chats/month quota
   */
  @Post('query')
  @HttpCode(200)
  @UseGuards(OptionalAuthGuard)
  async query(
    @Body(new ZodPipe(chatbotQuerySchema)) input: ChatbotQueryDto,
    @Req() req: MaybeUserRequest,
  ): Promise<ChatbotQueryResponse> {
    const userId = req.user?.userId || null;
    // Not raw x-forwarded-for: callers can set that and reset the free quota on every request.
    return this.routerService.handleQuery(input, userId, clientIp(req) || '127.0.0.1');
  }
}
