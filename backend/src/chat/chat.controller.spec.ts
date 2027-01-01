import { Test, TestingModule } from '@nestjs/testing';
import { ChatController } from './chat.controller.js';
import { ChatService } from './chat.service.js';
import type { AuthenticatedRequest } from '../auth/auth.controller.js';
import { vi } from 'vitest';

describe('ChatController', () => {
  let controller: ChatController;
  const askQuestion = vi.fn();

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ChatController],
      providers: [{ provide: ChatService, useValue: { askQuestion } }],
    }).compile();

    controller = module.get<ChatController>(ChatController);
    askQuestion.mockReset();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('passes the question string from the request body to the chat service', async () => {
    askQuestion.mockResolvedValue({ answer: 'Answer', sources: [] });

    await controller.askQuestions(
      'document-id',
      { user: { userId: 'user-id' } } as AuthenticatedRequest,
      'What does the document say?',
    );

    expect(askQuestion).toHaveBeenCalledWith(
      'document-id',
      'user-id',
      'What does the document say?',
    );
  });
});
