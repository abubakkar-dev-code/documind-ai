import {
  BadRequestException,
  Body,
  Controller,
  DefaultValuePipe,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Res,
  Req,
  UnauthorizedException,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { AuthGuard } from '../auth/guards/auth/auth.guard.js';
import { DocumentService } from './document.service.js';
import { FileInterceptor } from '@nestjs/platform-express';
import { multerConfig } from './config/multer.config.js';
import { createDocumentDto } from './dto/create-document.dto.js';
import type { AuthenticatedRequest } from '../auth/auth.controller.js';
import { ConfigService } from '@nestjs/config';
import cloudinary from 'cloudinary';
import { updateDocumentDto } from './dto/updateDocument.dto.js';
import { success } from 'zod';
import type { Response } from 'express';

@Controller('documents')
@UseGuards(AuthGuard)
export class DocumentController {
  constructor(
    private readonly documentService: DocumentService,
    private readonly configService: ConfigService,
  ) {}

  @Post()
  @UseInterceptors(FileInterceptor('file', multerConfig))
  async createDocument(
    @UploadedFile() file: Express.Multer.File,
    @Body() dto: createDocumentDto,
    @Req() req: AuthenticatedRequest,
  ) {
    if (!file) {
      throw new BadRequestException('Pdf file is required');
    }
    const userId = req.user.userId;
    try {
      const response = await cloudinary.v2.api.ping();

      console.log('Cloudinary ping:', response);
    } catch (error) {
      console.error('Cloudinary ping failed:', error);
    }

    return this.documentService.createDocument(file, dto, userId);
  }
  @Get()
  async getDocument(
    @Req() req: AuthenticatedRequest,
    @Query('pageNo', new DefaultValuePipe(1), ParseIntPipe)
    pageNo: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe)
    limit: number,
    @Query('search', new DefaultValuePipe(''))
    search: string,
  ) {
    const userId = req.user?.userId;
    if (!userId) {
      throw new UnauthorizedException('unAUthorized,please login to access');
    }
    return this.documentService.getAllDocuments(userId, pageNo, limit, search);
  }
  @Get(':id')
  async getDocumentById(
    @Param('id') id: string,
    @Req() req: AuthenticatedRequest,
  ) {
    const userId = req.user?.userId;
    if (!userId) {
      throw new UnauthorizedException('Unauthorized,please login to access');
    }
    return this.documentService.getSingleDocument(id, userId);
  }
  @Patch(':id')
  async updateDocument(
    @Param('id') id: string,
    @Body() body: updateDocumentDto,
    @Req() req: AuthenticatedRequest,
  ) {
    const userId = req.user?.userId;
    if (!userId) {
      throw new UnauthorizedException('userId not found');
    }
    return this.documentService.updateDocument(userId, id, body);
  }
  @Delete(':id')
  async deleteDocument(
    @Param('id') id: string,
    @Req() req: AuthenticatedRequest,
  ) {
    const userId = req.user?.userId;
    if (!userId) {
      throw new UnauthorizedException('Unauthorized ,please login to proceed');
    }
    return this.documentService.deleteDocument(id, userId);
  }
  @Get(':id/download')
  async downloadDocument(
    @Param('id') id: string,
    @Req() req: AuthenticatedRequest,
  ) {
    const userId = req.user?.userId;
    if (!userId) {
      throw new UnauthorizedException('Unauthorized,please login to proceed');
    }
    const result = await this.documentService.downloadDocument(id, userId);
    if (typeof result !== 'string') {
      return result;
    }
    return {
      success: true,
      message: 'Download URL generated successfully',
      data: {
        downloadUrl: result,
        expiresIn: 300,
      },
    };
  }

  @Get(':id/preview')
  async previewDocument(
    @Param('id') id: string,
    @Req() req: AuthenticatedRequest,
    @Res() response: Response,
  ) {
    const userId = req.user?.userId;
    if (!userId) {
      throw new UnauthorizedException('Unauthorized,please login to proceed');
    }
    const result = await this.documentService.downloadDocument(id, userId, false);
    if (typeof result !== 'string') {
      response.status(404).json(result);
      return;
    }
    const upstream = await fetch(result);
    if (!upstream.ok || !upstream.body) {
      response.status(upstream.status || 502).json({
        success: false,
        message: 'Could not retrieve the PDF for preview.',
      });
      return;
    }
    response.setHeader('Content-Type', 'application/pdf');
    response.setHeader('Content-Disposition', 'inline');
    response.setHeader('Cache-Control', 'private, no-store');
    const contentLength = upstream.headers.get('content-length');
    if (contentLength) response.setHeader('Content-Length', contentLength);
    response.end(Buffer.from(await upstream.arrayBuffer()));
  }
}
