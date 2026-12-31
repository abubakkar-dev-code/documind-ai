import { Module } from '@nestjs/common';
import { DocumentService } from './document.service.js';
import { MongooseModule } from '@nestjs/mongoose';
import { Document, DocumentSchema } from './schema/document.schema.js';
import { DocumentController } from './document.controller.js';
import { CloudinaryService } from '../cloudinary/cloudinary.service.js';
import { CloudinaryModule } from '../cloudinary/cloudinary.module.js';
import { AuthModule } from '../auth/auth.module.js';
import { QdrantModule } from '../qdrant/qdrant.module.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Document.name, schema: DocumentSchema },
    ]),
    CloudinaryModule,
    AuthModule,
    QdrantModule,
  ],
  providers: [DocumentService],
  exports: [DocumentService],
  controllers: [DocumentController],
})
export class DocumentModule {}
