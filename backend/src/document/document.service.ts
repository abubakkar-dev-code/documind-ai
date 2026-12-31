import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { CloudinaryService } from '../cloudinary/cloudinary.service.js';
import { Model } from 'mongoose';
import { createDocumentDto } from './dto/create-document.dto.js';
import cloudinary, { type UploadApiResponse } from 'cloudinary';
import { Document, DocumentStatus } from './schema/document.schema.js';
import { Readable } from 'stream';
import { AuthenticatedRequest } from '../auth/auth.controller.js';
import { success } from 'zod';
import { updateDocumentDto } from './dto/updateDocument.dto.js';
import { QdrantService } from '../qdrant/qdrant.service.js';

@Injectable()
export class DocumentService {
  constructor(
    @InjectModel(Document.name)
    private readonly documentModel: Model<Document>,
    private readonly cloudinaryService: CloudinaryService,
    private readonly qdrantService: QdrantService,
  ) {}

  async createDocument(
    file: Express.Multer.File,
    dto: createDocumentDto,
    userId: string,
  ) {
    let result: UploadApiResponse;

    try {
      result = await new Promise<UploadApiResponse>((resolve, reject) => {
        const uploadStream = cloudinary.v2.uploader.upload_stream(
          {
            resource_type: 'raw',
            folder: 'docmind/documents',
            type: 'authenticated',
          },
          (error, response) => {
            if (error) {
              return reject(error);
            }

            if (!response) {
              return reject(new Error('No response from Cloudinary'));
            }

            resolve(response);
          },
        );

        Readable.from(file.buffer).pipe(uploadStream);
      });

      console.log('Cloudinary upload successful:', result.public_id);
    } catch (error) {
      console.error('Cloudinary upload failed:', error);

      throw new InternalServerErrorException('Document upload failed');
    }

    try {
      const document = await this.documentModel.create({
        userId,
        title: dto.title,
        originalFileName: file.originalname,
        fileUrl: result.secure_url,
        mimeType: file.mimetype,
        size: file.size,
        storageKey: result.public_id,
        resource_type: result.resource_type,
        status: DocumentStatus.UPLOADED,
      });

      return {
        success: true,
        message: 'Document uploaded successfully',
        data: document,
      };
    } catch (error) {
      console.error('MongoDB creation failed:', error);

      try {
        await cloudinary.v2.uploader.destroy(result.public_id, {
          resource_type: result.resource_type,
          type: result.type,
        });
      } catch (cleanupError) {
        console.error('Cloudinary cleanup failed:', cleanupError);
      }

      throw new InternalServerErrorException('Failed to save document');
    }
  }
  async getAllDocuments(
    userId: string,
    pageNo: number,
    limit: number,
    search: string,
  ) {
    try {
      const filter = {
        userId,
      };
      const skip = (pageNo - 1) * limit;
      const totalDocument = await this.documentModel.countDocuments({ userId });
      const totalPages = Math.ceil(totalDocument / limit);
      const documents = await this.documentModel
        .find({ userId })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);
      if (documents.length === 0) {
        return {
          success: false,
          message: 'No documents found',
        };
      }
      return {
        success: true,
        message: 'Documents fetched successfully',
        data: documents,
        pagination: {
          currentPage: pageNo,
          totalPages,
          totalDocument,
        },
      };
    } catch (error) {
      return {
        success: false,
        message: `An error occurred: ${error}`,
      };
    }
  }
  async getSingleDocument(documentId: string, userId: string) {
    const singleDocument = await this.documentModel.findOne({
      _id: documentId,
      userId,
    });
    if (!singleDocument) {
      return { success: false, message: 'Document not found' };
    }
    return {
      success: true,
      message: 'Document fetched successfully',
      data: singleDocument,
    };
  }
  async updateDocument(
    userId: string,
    documentId: string,
    data: updateDocumentDto,
  ) {
    try {
      const document = await this.documentModel.findOneAndUpdate(
        { _id: documentId, userId },
        {
          $set: {
            title: data.title,
          },
        },
        { new: true },
      );
      if (!document) {
        return { success: false, message: 'Document not found' };
      }
      return {
        success: true,
        message: 'Document updated successfully',
        data: document,
      };
    } catch (error) {
      return {
        success: false,
        message: `An error occurred: ${error}`,
      };
    }
  }
  async deleteDocument(documentId: string, userId: string) {
    try {
      const result = await this.documentModel.findOne({
        _id: documentId,
        userId,
      });
      if (!result) {
        return { success: false, message: 'Document not found' };
      }
      await this.qdrantService.deleteChunk(documentId, userId);
      if (result?.storageKey) {
        await cloudinary.v2.uploader.destroy(result.storageKey, {
          resource_type: result.resource_type,
          type: 'authenticated',
        });
      }
      if (result.status === 'processing') {
        throw new ConflictException(
          `Cant delete the document with this ${result.status}`,
        );
      }
      await this.documentModel.deleteOne({
        _id: documentId,
        userId,
      });
      return {
        success: true,
        message: 'Document deleted successfully',
      };
    } catch (error) {
      return {
        success: false,
        message: `Internal server error ${error}`,
      };
    }
  }
  async downloadDocument(
    documentId: string,
    userId: string,
    attachment = true,
  ) {
    try {
      const document = await this.documentModel.findOne({
        _id: documentId,
        userId,
      });
      if (!document?.storageKey) {
        return {
          success: false,
          message: 'Document not found',
        };
      }
      const downloadUrl = cloudinary.v2.utils.private_download_url(
        document.storageKey,
        'pdf',
        {
          resource_type: document?.resource_type,
          type: 'authenticated',
          expires_at: Math.floor(Date.now() / 1000) + 300,
          ...(attachment ? { attachment: true } : {}),
        },
      );
      return downloadUrl;
    } catch (error) {
      return {
        success: false,
        message: `Internal server error ${error}`,
      };
    }
  }
}
