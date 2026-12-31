import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types, Schema as MongooseSchema } from 'mongoose';

export enum DocumentStatus {
  UPLOADED = 'uploaded',
  PROCESSING = 'processing',
  PROCESSED = 'processed',
  READY = 'ready',
  FAILED = 'failed',
}

@Schema({ timestamps: true })
export class Document {
  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'User',
    required: true,
  })
  userId: Types.ObjectId;

  @Prop({
    required: true,
    trim: true,
    maxlength: 200,
  })
  title: string;

  @Prop({
    required: true,
    trim: true,
    maxlength: 255,
  })
  originalFileName: string;
  @Prop({
    required: true,
    trim: true,
  })
  fileUrl: string;

  @Prop({
    required: true,
    enum: ['application/pdf'],
  })
  mimeType: string;

  @Prop({
    required: true,
    min: 1,
    max: 20 * 1024 * 1024,
    validate: Number.isInteger,
  })
  size: number;

  @Prop({
    required: true,
    trim: true,
    unique: true,
  })
  storageKey: string;
  @Prop({
    required: true,
    trim: true,
  })
  resource_type: string;

  @Prop({
    type: String,
    enum: Object.values(DocumentStatus),
    default: DocumentStatus.UPLOADED,
    required: true,
  })
  status: DocumentStatus;
}

export const DocumentSchema = SchemaFactory.createForClass(Document);

DocumentSchema.index({ userId: 1, createdAt: -1 });
