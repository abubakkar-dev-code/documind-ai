import {
  Controller,
  Param,
  Post,
  Req,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '../auth/guards/auth/auth.guard.js';
import { CloudinaryService } from '../cloudinary/cloudinary.service.js';
import { DocumentService } from '../document/document.service.js';
import type { AuthenticatedRequest } from '../auth/auth.controller.js';
import { DocumentProcessingService } from './document-processing.service.js';

@Controller('documents')
@UseGuards(AuthGuard)
export class DocumentProcessingController {
  constructor(
    private readonly documentProcessService: DocumentProcessingService,
  ) {}
  @Post(':id/process')
  async processDocument(
    @Req() req: AuthenticatedRequest,
    @Param('id') id: string,
  ) {
    const userId = req.user?.userId;
    if (!userId) {
      throw new UnauthorizedException('Unauthorized,please login to access');
    }
    return this.documentProcessService.processDocument(id, userId);
  }
}
