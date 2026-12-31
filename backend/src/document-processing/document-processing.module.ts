import { Module } from '@nestjs/common';
import { DocumentProcessingService } from './document-processing.service.js';
import { DocumentProcessingController } from './document-processing.controller.js';
import { DocumentModule } from '../document/document.module.js';
import { AuthModule } from '../auth/auth.module.js';
import { Mongoose } from 'mongoose';
import { MongooseModule, Schema } from '@nestjs/mongoose';
import {
  Document,
  DocumentSchema,
} from '../document/schema/document.schema.js';
import { AuthGuard } from '../auth/guards/auth/auth.guard.js';
import { CloudinaryService } from '../cloudinary/cloudinary.service.js';
import { CloudinaryModule } from '../cloudinary/cloudinary.module.js';
import { EmbeddingModule } from '../embedding/embedding.module.js';
import { QdrantModule } from '../qdrant/qdrant.module.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: Document.name,
        schema: DocumentSchema,
      },
    ]),
    AuthModule,
    CloudinaryModule,
    EmbeddingModule,
    QdrantModule,
  ],
  providers: [DocumentProcessingService],
  controllers: [DocumentProcessingController],
  exports: [DocumentProcessingService],
})
export class DocumentProcessingModule {}
