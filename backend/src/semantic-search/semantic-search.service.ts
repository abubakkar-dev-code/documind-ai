import {
  BadRequestException,
  ConflictException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { EmbeddingService } from '../embedding/embedding.service.js';
import { Model } from 'mongoose';
import { QdrantService } from '../qdrant/qdrant.service.js';
import {
  DocumentStatus,
  Document,
} from '../document/schema/document.schema.js';

@Injectable()
export class SemanticSearchService {
  constructor(
    @InjectModel(Document.name) private readonly documentModel: Model<Document>,
    private readonly embeddingService: EmbeddingService,
    private readonly qdrantService: QdrantService,
  ) {}
  async semanticSearch(documentId: string, userId: string, question: string) {
    const document = await this.documentModel.findOne({
      _id: documentId,
      userId,
    });

    if (!document) {
      throw new NotFoundException('Document not found');
    }

    if (document.status !== DocumentStatus.PROCESSED) {
      throw new ConflictException('Document has not been processed');
    }

    if (typeof question !== 'string' || !question.trim()) {
      throw new BadRequestException('Question is required');
    }
    const [queryEmbedding] = await this.embeddingService.generateEmbedding(
      [question],
      'RETRIEVAL_QUERY',
    );
    if (!queryEmbedding || queryEmbedding.length !== 768) {
      throw new InternalServerErrorException(
        'Failed to generate query embedding',
      );
    }
    const result = await this.qdrantService.searchChunks(
      documentId,
      userId,
      queryEmbedding,
    );
    return result;
  }
}
