import { Module } from '@nestjs/common';
import { ChatService } from './chat.service.js';
import { ChatController } from './chat.controller.js';
import { RagModule } from '../rag/rag.module.js';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from '../auth/auth.module.js';
import { MongooseModule } from '@nestjs/mongoose';
import {
  Conversation,
  conversationSchema,
} from './chatSchema/conversation.schems.js';
import { Message, MessageSchema } from './chatSchema/chat.schema.js';
import { DocumentModule } from '../document/document.module.js';
import {
  Document,
  DocumentSchema,
} from '../document/schema/document.schema.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Conversation.name, schema: conversationSchema },
      { name: Message.name, schema: MessageSchema },
      { name: Document.name, schema: DocumentSchema },
    ]),
    DocumentModule,
    AuthModule,
    RagModule,
    ConfigModule,
  ],
  providers: [ChatService],
  controllers: [ChatController],
})
export class ChatModule {}
