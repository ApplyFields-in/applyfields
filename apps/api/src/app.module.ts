<<<<<<< HEAD
import { Module } from '@nestjs/common';
import { APP_FILTER, APP_GUARD } from '@nestjs/core';
=======
import { Module, type OnApplicationShutdown } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
>>>>>>> origin/main
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { SentryGlobalFilter, SentryModule } from '@sentry/nestjs/setup';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { clientIp, isOurServerRender } from './common/client-ip.js';
import { closeRedisClients, RedisThrottlerStorage } from './common/redis.js';
import { VaultService } from './common/vault.service.js';
import { AdminModule } from './modules/admin/admin.module.js';
import { AuthModule } from './modules/auth/auth.module.js';
import { HomeModule } from './modules/home/home.module.js';
import { OpportunitiesModule } from './modules/opportunities/opportunities.module.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { ServicesModule } from './modules/services/services.module.js';
import { UsersModule } from './modules/users/users.module.js';
import { NotificationsModule } from './modules/notifications/notifications.module.js';
import { SavedModule } from './modules/saved/saved.module.js';
import { LocationsModule } from './modules/locations/locations.module.js';
import { SearchModule } from './modules/search/search.module.js';

import { CareerModule } from './modules/career/career.module.js';
import { RoadmapsModule } from './modules/roadmaps/roadmaps.module.js';
import { InstitutionsModule } from './modules/institutions/institutions.module.js';
import { GuidanceModule } from './modules/guidance/guidance.module.js';
import { PartnersModule } from './modules/partners/partners.module.js';
import { BookingsModule } from './modules/bookings/bookings.module.js';
import { CommunityModule } from './modules/community/community.module.js';
import { DocumentsModule } from './modules/documents/documents.module.js';
import { ApplicationsModule } from './modules/applications/applications.module.js';
import { ReportsModule } from './modules/reports/reports.module.js';
import { AnalyticsModule } from './modules/analytics/analytics.module.js';
import { MessagesModule } from './modules/messages/messages.module.js';
import { ChatbotModule } from './modules/chatbot/chatbot.module.js';
import { PaymentsModule } from './modules/payments/payments.module.js';

@Module({
  imports: [
    SentryModule.forRoot(),
    // Per real client IP (see common/client-ip.ts: our Next apps forward it, everyone else is req.ip).
    // Generous enough for a CSC centre or college sharing one IP; sign-in routes are tighter
    // (AUTH_THROTTLE). Our own server-rendered pages are not limited (they're cached, not visitors).
    // Uses RedisThrottlerStorage when REDIS_URL is set, falling back to in-memory storage otherwise.
    ThrottlerModule.forRoot({
      throttlers: [{ name: 'default', ttl: 60_000, limit: 300 }],
      storage: new RedisThrottlerStorage(),
      getTracker: (req) => clientIp(req as Parameters<typeof clientIp>[0]) ?? 'unknown',
      skipIf: (ctx) =>
        process.env.NODE_ENV === 'test' ||
        process.env.RATE_LIMIT === 'off' ||
        isOurServerRender(ctx.switchToHttp().getRequest()),
    }),
    PrismaModule,
    HomeModule,
    OpportunitiesModule,
    ServicesModule,
    AdminModule,
    AuthModule,
    UsersModule,
    SavedModule,
    LocationsModule,
    SearchModule,
    NotificationsModule,
    RoadmapsModule,
    InstitutionsModule,
    GuidanceModule,
    CareerModule,
    PartnersModule,
    BookingsModule,
    CommunityModule,
    DocumentsModule,
    ApplicationsModule,
    ReportsModule,
    PaymentsModule,
    AnalyticsModule,
    MessagesModule,
    ChatbotModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    VaultService,
    { provide: APP_FILTER, useClass: SentryGlobalFilter },
    { provide: APP_GUARD, useClass: ThrottlerGuard },
  ],
})
export class AppModule implements OnApplicationShutdown {
  async onApplicationShutdown(): Promise<void> {
    await closeRedisClients();
  }
}
