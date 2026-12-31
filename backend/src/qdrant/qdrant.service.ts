import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { QdrantClient } from '@qdrant/js-client-rest';
import { match } from 'assert';
import { randomUUID } from 'crypto';

export interface EmbeddedChunk {
  text: string;
  pageNumber: number;
  chunkIndex: number;
  embedding: number[];
}
@Injectable()
export class QdrantService implements OnModuleInit {
  private readonly collectionName = 'document_chunks';
  constructor(
    @Inject('QDRANT')
    private readonly qdrantClient: QdrantClient,
  ) {}
  async initializeCollection() {
    try {
      const result = await this.qdrantClient.getCollections();
      const exist = result.collections.some(
        (collection) => collection.name === this.collectionName,
      );
      if (!exist) {
        await this.qdrantClient.createCollection(this.collectionName, {
          vectors: { size: 768, distance: 'Cosine' },
        });
        console.log('Qdrant collection created successfully');
      }
    } catch (error) {
      console.log('Qdrant collection already exists');
    }
  }
  async InitializePayloadIndexes() {
    try {
      await this.qdrantClient.createPayloadIndex(this.collectionName, {
        field_name: 'userId',
        field_schema: 'keyword',
        wait: true,
      });
      await this.qdrantClient.createPayloadIndex(this.collectionName, {
        field_name: 'documentId',
        field_schema: 'keyword',
        wait: true,
      });
      console.log('payload index created sucessfully');
    } catch (error) {
      console.log('Failed to create payload Index');
    }
  }
  async storeChunk(
    documentId: string,
    userId: string,
    chunks: EmbeddedChunk[],
  ) {
    const points = chunks.map((chunk) => ({
      id: randomUUID(),
      vector: chunk.embedding,
      text: chunk.text,
      payload: {
        documentId,
        userId,
        text: chunk.text,
        pageNumber: chunk.pageNumber,
        chunkIndex: chunk.chunkIndex,
        embeddingModel: 'gemini-embedding-001',
      },
    }));
    const result = await this.qdrantClient.upsert(this.collectionName, {
      wait: true,
      points,
    });

    return result;
  }
  async deleteChunk(documentId: string, userId: string) {
    const result = await this.qdrantClient.delete(this.collectionName, {
      wait: true,
      filter: {
        must: [
          { key: 'documentId', match: { value: documentId } },
          { key: 'userId', match: { value: userId } },
        ],
      },
    });
    return result;
  }
  async searchChunks(
    documentId: string,
    userId: string,
    queryEmbedding: number[],
    limit: number = 5,
  ) {
    const result = await this.qdrantClient.query(this.collectionName, {
      query: queryEmbedding,
      limit,
      with_payload: true,
      with_vector: false,
      filter: {
        must: [
          { key: 'documentId', match: { value: documentId } },
          {
            key: 'userId',
            match: {
              value: userId,
            },
          },
        ],
      },
    });
    return result.points;
  }
  async onModuleInit() {
    try {
      const result = await this.qdrantClient.getCollections();
      console.log('Qdrant connected successfully');
      console.log(result);
      await this.initializeCollection();
      await this.InitializePayloadIndexes();
    } catch (error) {
      console.error('Qdrant connection failed', error);
    }
  }
}
