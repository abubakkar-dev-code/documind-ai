import { Module } from '@nestjs/common';
import { QdrantService } from './qdrant.service.js';
import { QdrantProvider } from './provider/qdrant.provider.js';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [ConfigModule],
  providers: [QdrantProvider, QdrantService],
  exports: [QdrantService],
})
export class QdrantModule {}
