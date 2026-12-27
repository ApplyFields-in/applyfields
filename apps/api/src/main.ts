// Load apps/api/.env before anything reads process.env (DATABASE_URL, CORS_ORIGINS, PORT…)
import 'dotenv/config';
import './instrument.js';

// Permit Supabase pooler TLS certificate on dev environments
if (!process.env.NODE_ENV || process.env.NODE_ENV === 'development') {
  process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
}
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import cookieParser from 'cookie-parser';
import compression from 'compression';
import { HttpCacheInterceptor } from './common/http-cache.interceptor.js';
import { rateLimit, securityHeaders } from './common/security.middleware.js';
import { AppModule } from './app.module.js';

// Auto-load .env if available
if (typeof process.loadEnvFile === 'function') {
  const localEnv = join(process.cwd(), '.env');
  if (existsSync(localEnv)) {
    try {
      process.loadEnvFile(localEnv);
    } catch {}
  }
}

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, { rawBody: true }); // rawBody: Razorpay webhook signature

  // Render sits behind one proxy: trust it so req.ip is the caller, not the load balancer.
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(securityHeaders);
  app.use(rateLimit);


  // Gzip / Brotli compression for all JSON payloads over 1KB
  app.use(
    compression({
      threshold: 1024,
      level: 6,
    }),
  );

  app.useBodyParser('json', { limit: '25mb' });
  app.useBodyParser('urlencoded', { limit: '25mb', extended: true });
  app.use(cookieParser());
  app.useGlobalInterceptors(new HttpCacheInterceptor());
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
    }),
  );

  // Every route starts with /api/v1 (e.g. GET /api/v1/opportunities)
  app.setGlobalPrefix('api/v1');

  const defaultOrigins = [
    'http://localhost:3000',
    'http://localhost:3001',
    'http://localhost:3002',
    'http://localhost:3003',
    'http://localhost:3004',
    'http://127.0.0.1:3000',
    'http://127.0.0.1:3001',
    'http://127.0.0.1:3002',
    'http://127.0.0.1:3003',
    'http://127.0.0.1:3004',
    'http://localhost:3005',
    'http://127.0.0.1:3005',
    'https://applyfields.com',
    'https://www.applyfields.com',
    'https://partners.applyfields.com',
    'https://service.applyfields.com',
    'https://admin.applyfields.com',
    'https://resumemaker.applyfields.com',
    'https://career.applyfields.com',
    // Our Vercel deployments, by name: anyone can host a site on *.vercel.app.
    'https://applyfields-web-two.vercel.app',
    'https://applyfields-4alm.vercel.app',
    'https://applyfields.vercel.app',
    'https://applyfields-admin.vercel.app',
    'https://applyfields-career.vercel.app',
  ];
  const configuredOrigins = (process.env.CORS_ORIGINS ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const origins = Array.from(
    new Set([...defaultOrigins, ...configuredOrigins]),
  );

  // Only our own web apps may call the API from a browser. Auth cookies are SameSite=None in
  // production, so a wrongly allowed origin could act as the signed-in user.
  // Extra origins (e.g. a Vercel preview URL) go in CORS_ORIGINS.
  app.enableCors({
    origin: (requestOrigin, callback) => {
      // Allow requests with no origin (like mobile apps, curl, SSR)
      if (!requestOrigin) return callback(null, true);
      const isAllowed =
        origins.includes(requestOrigin) ||
        /^https:\/\/([a-z0-9-]+\.)*applyfields\.(com|in)$/.test(requestOrigin) ||
        /^https?:\/\/localhost(:\d+)?$/.test(requestOrigin) ||
        /^https?:\/\/127\.0\.0\.1(:\d+)?$/.test(requestOrigin);

      return callback(null, isAllowed);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept', 'Cookie'],
  });

  // Render sends SIGTERM on every deploy: stop timers, finish queued pushes, close the DB pool.
  app.enableShutdownHooks();

  const port = process.env.PORT ?? 4000;
  await app.listen(port);
  console.log(`\n🚀 [ApplyFields API] Ready & listening on http://localhost:${port}/api/v1\n`);
}
await bootstrap();
