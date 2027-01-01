import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { Types } from 'mongoose';

export enum MessageRole {
  USER = 'user',
  ASSISTANT = 'assistant',
}

@Schema({ _id: false })
export class MessageSource {
  @Prop({ required: true })
  sourceId: number;

  @Prop({ required: true })
  text: string;

  @Prop({ required: true })
  pageNumber: number;

  @Prop({ required: true })
  chunkIndex: number;

  @Prop({ required: true })
  score: number;
}

export const MessageSourceSchema = SchemaFactory.createForClass(MessageSource);

@Schema({ timestamps: true })
export class Message {
  @Prop({
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Conversation',
    required: true,
  })
  conversationId: Types.ObjectId;

  @Prop({
    type: String,
    enum: MessageRole,
    required: true,
  })
  role: MessageRole;

  @Prop({ required: true, trim: true })
  content: string;

  @Prop({
    type: [MessageSourceSchema],
    default: [],
  })
  sources: MessageSource[];
}

export const MessageSchema = SchemaFactory.createForClass(Message);

MessageSchema.index({
  conversationId: 1,
  createdAt: 1,
});
