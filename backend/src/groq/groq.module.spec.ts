import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import { vi } from 'vitest';
import { GroqModule } from './groq.module.js';
import { GroqService } from './groq.service.js';

describe('GroqModule', () => {
  it('resolves GroqService with the registered Groq provider', async () => {
    const module = await Test.createTestingModule({
      imports: [GroqModule],
    })
      .overrideProvider(ConfigService)
      .useValue({ getOrThrow: vi.fn().mockReturnValue('test-api-key') })
      .compile();

    expect(module.get(GroqService)).toBeDefined();

    await module.close();
  });
});
