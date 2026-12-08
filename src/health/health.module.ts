import { Module } from '@nestjs/common';
import { TerminusModule } from '@nestjs/terminus';
import { EmailModule } from '@/email/email.module.js';
import { EmailHealthController } from './email-health.controller.js';
import { HealthController } from './health.controller.js';

@Module({
  imports: [TerminusModule, EmailModule],
  controllers: [HealthController, EmailHealthController],
})
export class HealthModule {}
