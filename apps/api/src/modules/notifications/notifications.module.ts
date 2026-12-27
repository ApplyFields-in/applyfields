import { Module } from '@nestjs/common';
import { StaffGuard } from '../../common/staff.guard.js';
import { EligibilityModule } from '../eligibility/eligibility.module.js';
import { NotificationsAdminController } from './notifications-admin.controller.js';
import { NotificationsController } from './notifications.controller.js';
import { NotificationsScheduler } from './notifications.scheduler.js';
import { NotificationsService } from './notifications.service.js';
import { SseService } from './sse.service.js';

@Module({
  imports: [EligibilityModule],
  controllers: [NotificationsController, NotificationsAdminController],
  providers: [NotificationsService, NotificationsScheduler, SseService, StaffGuard],
  exports: [NotificationsService, SseService],
})
export class NotificationsModule {}
