import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { Types } from 'mongoose';

@Schema({ timestamps: true })
export class Conversation {
  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;
  @Prop({
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Document',
    required: true,
  })
  documentId: Types.ObjectId;
  @Prop({ required: true })
  title: string;
  @Prop({ type: Date, default: Date.now() })
  lastMessage: Date;
}
export const conversationSchema = SchemaFactory.createForClass(Conversation);
