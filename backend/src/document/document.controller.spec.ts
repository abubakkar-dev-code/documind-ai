import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { vi } from 'vitest';
import { DocumentController } from './document.controller.js';
import { DocumentService } from './document.service.js';
import type { AuthenticatedRequest } from '../auth/auth.controller.js';
import { AuthGuard } from '../auth/guards/auth/auth.guard.js';

describe('DocumentController', () => {
  let controller: DocumentController;
  const documentService = {
    downloadDocument: vi.fn(),
  };

  beforeEach(async () => {
    documentService.downloadDocument.mockReset();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [DocumentController],
      providers: [
        { provide: DocumentService, useValue: documentService },
        { provide: ConfigService, useValue: {} },
      ],
    })
      .overrideGuard(AuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<DocumentController>(DocumentController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('returns the resolved download URL', async () => {
    const downloadUrl = 'https://example.com/document.pdf';
    documentService.downloadDocument.mockResolvedValue(downloadUrl);

    await expect(
      controller.downloadDocument('document-id', {
        user: { userId: 'user-id' },
      } as AuthenticatedRequest),
    ).resolves.toEqual({
      success: true,
      message: 'Download URL generated successfully',
      data: { downloadUrl, expiresIn: 300 },
    });

    expect(documentService.downloadDocument).toHaveBeenCalledWith(
      'document-id',
      'user-id',
    );
  });

  it('passes through a service failure response', async () => {
    const failure = { success: false, message: 'Document not found' };
    documentService.downloadDocument.mockResolvedValue(failure);

    await expect(
      controller.downloadDocument('document-id', {
        user: { userId: 'user-id' },
      } as AuthenticatedRequest),
    ).resolves.toEqual(failure);
  });

  it('returns an inline preview URL', async () => {
    const previewUrl = 'https://example.com/document.pdf';
    documentService.downloadDocument.mockResolvedValue(previewUrl);

    await expect(
      controller.previewDocument(
        'document-id',
        {
          user: { userId: 'user-id' },
        } as AuthenticatedRequest,
        false,
      ),
    ).resolves.toEqual({
      success: true,
      message: 'Preview URL generated successfully',
      data: { previewUrl, expiresIn: 300 },
    });

    expect(documentService.downloadDocument).toHaveBeenCalledWith(
      'document-id',
      'user-id',
      false,
    );
  });
});
