import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { DrizzleModule } from '@nestjs/drizzle';
import { StorageModule } from '@nestjs/storage';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { drizzle } from 'drizzle-orm/node-postgres';
import { AdminCoursesController } from './admin-courses.controller.js';
import { AuthGuard } from './auth.js';
import { ClerkWebhookController } from './clerk-webhook.controller.js';
import { ContactController } from './contact.controller.js';
import { DiscussionController } from './discussion.controller.js';
import { EntitiesController } from './entities.controller.js';
import { HealthController } from './health.controller.js';
import { LearningController } from './learning.controller.js';
import { mediaDisk, UploadsController } from './uploads.controller.js';
import { UsersController } from './users.controller.js';

/** Signed-in callers are limited per account, everyone else per IP. Runs after AuthGuard sets req.user. */
class Throttle extends ThrottlerGuard {
  protected override async getTracker(req: Record<string, any>) {
    return req.user?.id ?? req.ip;
  }
}

@Module({
  imports: [
    DrizzleModule.forRoot({ drizzle, connection: process.env.DATABASE_URL! }),
    StorageModule.forRootAsync({ useFactory: () => ({ disks: { media: mediaDisk() } }) }),
    // ponytail: in-memory counters, per instance; move to a Redis store when the API runs on several machines.
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 300 }]),
  ],
  controllers: [
    AdminCoursesController,
    ClerkWebhookController,
    ContactController,
    DiscussionController,
    EntitiesController,
    HealthController,
    UsersController,
    LearningController,
    UploadsController,
  ],
  providers: [
    { provide: APP_GUARD, useClass: AuthGuard },
    { provide: APP_GUARD, useClass: Throttle },
  ],
})
export class AppModule {}
