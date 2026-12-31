import { Module } from '@nestjs/common';
import { EmbeddingService } from './embedding.service.js';
import { GeminiProvider } from './provider/gemini.provider.js';

@Module({
  providers: [EmbeddingService, GeminiProvider],
  exports: [EmbeddingService],
})
export class EmbeddingModule {}
