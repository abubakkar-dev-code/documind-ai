import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose from 'mongoose';

@Schema({ timestamps: true })
export class Session {
  @Prop({
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  })
  userId: mongoose.Types.ObjectId;

  @Prop({ required: true, select: false })
  refreshTokenHash: string;

  @Prop({ required: true, select: false })
  currentJti: string;

  @Prop()
  ipAddress: string;

  @Prop()
  userAgent: string;

  @Prop({ required: true })
  expiresAt: Date;

  @Prop({ type: Date, default: null })
  revokedAt: Date | null;

  @Prop({ default: Date.now })
  lastActiveAt: Date;
  @Prop({ default: false })
  isCurrentSession: boolean;
}

export const sessionSchema = SchemaFactory.createForClass(Session);
