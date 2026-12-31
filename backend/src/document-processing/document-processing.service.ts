import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { DocumentService } from '../document/document.service.js';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  Document,
  DocumentStatus,
} from '../document/schema/document.schema.js';
import { success } from 'zod';
import axios from 'axios';
import { PDFParse } from 'pdf-parse';
import cloudinary from 'cloudinary';
import { CloudinaryService } from '../cloudinary/cloudinary.service.js';
import { RecursiveCharacterTextSplitter } from '@langchain/textsplitters';
import { EmbeddingService } from '../embedding/embedding.service.js';
import { QdrantService } from '../qdrant/qdrant.service.js';

@Injectable()
export class DocumentProcessingService {
  constructor(
    @InjectModel(Document.name)
    private readonly documentModel: Model<Document>,
    private readonly cloudinaryService: CloudinaryService,
    private readonly embeddingService: EmbeddingService,
    private readonly qdrantService: QdrantService,
  ) {}
  async extractPdf(pdfUrl: string) {
    try {
      const response = await axios.get<ArrayBuffer>(pdfUrl, {
        responseType: 'arraybuffer',
      });
      const buffer = Buffer.from(response.data);
      const parse = new PDFParse({
        data: buffer,
      });
      try {
        const result = await parse.getText();
        return {
          text: result.text,
          totalPages: result.total,
          pages: result.pages,
        };
      } catch (error) {
        console.log('Failed to parse the text');
      }
    } catch (error) {
      return {
        success: false,
        message: `failed to process the document ${error}`,
      };
    }
  }
  private async chunkText(pages: { num: number; text: string }[]) {
    const splitter = new RecursiveCharacterTextSplitter({
      chunkSize: 1000,
      chunkOverlap: 200,
    });
    const chunks: { text: string; pageNumber: number; chunkIndex: number }[] =
      [];
    for (const page of pages) {
      const pageText = page.text.trim();
      if (!pageText) {
        continue;
      }
      const pageChunks = await splitter.splitText(pageText);
      for (const chunk of pageChunks) {
        chunks.push({
          text: chunk,
          pageNumber: page.num,
          chunkIndex: chunks.length,
        });
      }
    }
    return chunks;
  }

  async processDocument(documentId: string, userId: string) {
    const documentMetaData = await this.documentModel.findOneAndUpdate(
      {
        _id: documentId,
        userId,
        status: DocumentStatus.UPLOADED,
      },
      { $set: { status: DocumentStatus.PROCESSING } },
      { new: true },
    );
    if (!documentMetaData) {
      const document = await this.documentModel.findOne({
        _id: documentId,
        userId,
      });

      if (!document) {
        throw new NotFoundException('Document not found');
      }

      throw new ConflictException(
        `Document cannot be processed with status: ${document.status}`,
      );
    }
    try {
      const downloadUrl = this.cloudinaryService.generateDownloadUrl(
        documentMetaData.storageKey,
        documentMetaData.resource_type,
      );
      const result = await this.extractPdf(downloadUrl);
      if (!result || !('text' in result) || typeof result.text !== 'string') {
        return {
          success: false,
          message: 'Failed to extract text from document',
        };
      }
      const chunks = await this.chunkText(result.pages);
      const text = chunks.map((chunk) => chunk.text);

      const embeddings = await this.embeddingService.generateEmbedding(text);
      const embdeddingChunks = chunks.map((chunk, index) => ({
        ...chunk,
        embedding: embeddings[index],
      }));
      await this.qdrantService.storeChunk(documentId, userId, embdeddingChunks);
      await this.documentModel.updateOne(
        { _id: documentId, userId },
        {
          $set: {
            status: DocumentStatus.PROCESSED,
          },
        },
      );
      return {
        success: true,
        message: 'Document processed successfully',
        data: {
          documentId,
          totalChunks: embdeddingChunks.length,
        },
      };
    } catch (error) {
      await this.documentModel.updateOne(
        { _id: documentId, userId },
        {
          $set: {
            status: DocumentStatus.FAILED,
          },
        },
      );
      console.error('Document processing failed', error);

      if (error instanceof UnprocessableEntityException) {
        throw error;
      }

      throw new InternalServerErrorException('Document processing failed');
    }
  }
}
