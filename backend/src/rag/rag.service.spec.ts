import { Test, TestingModule } from '@nestjs/testing';
import { RagService } from './rag.service.js';
import { SemanticSearchService } from '../semantic-search/semantic-search.service.js';
import { GroqService } from '../groq/groq.service.js';
import { BadRequestException } from '@nestjs/common';
import { vi } from 'vitest';

describe('RagService', () => {
  let service: RagService;
  const semanticSearch = vi.fn();
  const generatedPrompt = vi.fn();

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RagService,
        { provide: SemanticSearchService, useValue: { semanticSearch } },
        { provide: GroqService, useValue: { generatedPrompt } },
      ],
    }).compile();

    service = module.get<RagService>(RagService);
    semanticSearch.mockReset();
    generatedPrompt.mockReset();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('preserves HTTP exceptions from semantic search', async () => {
    const error = new BadRequestException('Question is required');
    semanticSearch.mockRejectedValue(error);

    await expect(
      service.generateResponse('document-id', 'user-id', ''),
    ).rejects.toBe(error);
  });
});
