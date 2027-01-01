import { Module } from '@nestjs/common';
import { GroqService } from './groq.service.js';
import { ConfigModule } from '@nestjs/config';
import { GroqProvider } from './provider/groq.provider.js';

@Module({
  imports: [ConfigModule],
  providers: [GroqProvider, GroqService],
  exports: [GroqService],
})
export class GroqModule {}
