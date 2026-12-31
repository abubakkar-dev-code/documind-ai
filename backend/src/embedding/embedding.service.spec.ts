import { Test, TestingModule } from '@nestjs/testing';
import { EmbeddingService } from './embedding.service.js';
import { vi } from 'vitest';

describe('EmbeddingService', () => {
  let service: EmbeddingService;
  const embedContent = vi.fn().mockResolvedValue({
    embeddings: [
      { values: Array(768).fill(1) },
      { values: Array(768).fill(1) },
    ],
  });

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EmbeddingService,
        {
          provide: 'GEMINI',
          useValue: { models: { embedContent } },
        },
      ],
    }).compile();

    service = module.get<EmbeddingService>(EmbeddingService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should return one embedding per input text', async () => {
    const embeddings = await service.generateEmbedding(['first chunk', 'second chunk']);

    expect(embeddings).toHaveLength(2);
    expect(embeddings[0]).toHaveLength(768);
    expect(embeddings[1]).toHaveLength(768);
  });
});
