import { Module } from '@nestjs/common';
import { StorageService } from '../../common/storage.service.js';
import { VaultService } from '../../common/vault.service.js';
import { VirusScanService } from '../../common/virus-scan.service.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { DocumentsController } from './documents.controller.js';
import { DocumentsService } from './documents.service.js';
import { VaultConsentService } from './vault-consent.service.js';

@Module({
  controllers: [DocumentsController],
  providers: [
    DocumentsService,
    PrismaService,
    StorageService,
    VaultService,
    VirusScanService,
    VaultConsentService,
  ],
  exports: [DocumentsService, VaultService, VaultConsentService],
})
export class DocumentsModule {}
