import { Module } from '@nestjs/common';
import { SemanticSearchService } from './semantic-search.service.js';
import { SemanticSearchController } from './semantic-search.controller.js';
import { QdrantModule } from '../qdrant/qdrant.module.js';
import { MongooseModule } from '@nestjs/mongoose';
import {
  Document,
  DocumentSchema,
} from '../document/schema/document.schema.js';
import { EmbeddingModule } from '../embedding/embedding.module.js';
import { AuthModule } from '../auth/auth.module.js';

@Module({
  imports: [
    AuthModule,
    EmbeddingModule,
    QdrantModule,
    MongooseModule.forFeature([
      { name: Document.name, schema: DocumentSchema },
    ]),
  ],
  providers: [SemanticSearchService],
  controllers: [SemanticSearchController],
  exports: [SemanticSearchService],
})
export class SemanticSearchModule {}
