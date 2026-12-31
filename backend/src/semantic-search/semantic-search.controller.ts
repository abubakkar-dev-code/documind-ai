import { Body, Controller, Param, Post, Req, UseGuards } from '@nestjs/common';
import { SemanticSearchService } from './semantic-search.service.js';
import type { AuthenticatedRequest } from '../auth/auth.controller.js';
import { AuthGuard } from '../auth/guards/auth/auth.guard.js';

@Controller('document')
@UseGuards(AuthGuard)
export class SemanticSearchController {
  constructor(private readonly semanticService: SemanticSearchService) {}
  @Post(':id/search')
  async searchDocument(
    @Param('id') documentId: string,
    @Req() req: AuthenticatedRequest,
    @Body('question') question: string,
  ) {
    const userId = req.user?.userId;
    const results = await this.semanticService.semanticSearch(
      documentId,
      userId,
      question,
    );

    return {
      success: true,
      message: 'Semantic search completed',
      data: results,
    };
  }
}
