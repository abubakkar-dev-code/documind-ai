import { Module } from '@nestjs/common';
import { RagService } from './rag.service.js';
import { SemanticSearchModule } from '../semantic-search/semantic-search.module.js';
import { GroqModule } from '../groq/groq.module.js';

@Module({
  imports: [SemanticSearchModule, GroqModule],
  providers: [RagService],
  exports: [RagService],
})
export class RagModule {}
