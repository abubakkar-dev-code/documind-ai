import { GoogleGenAI } from '@google/genai';
import {
  Inject,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';

@Injectable()
export class EmbeddingService {
  constructor(@Inject('GEMINI') private readonly geminiClient: GoogleGenAI) {}

  async generateEmbedding(
    text: string[],
    taskType: 'RETRIEVAL_DOCUMENT' | 'RETRIEVAL_QUERY' = 'RETRIEVAL_DOCUMENT',
  ): Promise<number[][]> {
    if (text.length === 0) return [];
    const result = await this.geminiClient.models.embedContent({
      model: 'gemini-embedding-001',
      contents: text,
      config: {
        taskType,
        outputDimensionality: 768,
      },
    });
    const embedding = result.embeddings;
    if (!embedding || embedding.length !== text.length) {
      throw new InternalServerErrorException('Failed to generate embedding');
    }

    return embedding.map((embed) => {
      const values = embed.values;
      if (!values || values.length !== 768) {
        throw new InternalServerErrorException('Invalid embedding dimensions');
      }
      const norm = Math.hypot(...values);

      if (!Number.isFinite(norm) || norm === 0) {
        throw new InternalServerErrorException('Invalid embedding');
      }

      return values.map((value) => value / norm);
    });
  }
}
