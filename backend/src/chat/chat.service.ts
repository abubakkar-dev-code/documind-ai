import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { RagService } from '../rag/rag.service.js';
import type { historyMessage } from '../rag/rag.service.js';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Document } from '../document/schema/document.schema.js';
import { Conversation } from './chatSchema/conversation.schems.js';
import { Message, MessageRole } from './chatSchema/chat.schema.js';

@Injectable()
export class ChatService {
  constructor(
    @InjectModel(Conversation.name)
    private readonly conversationModel: Model<Conversation>,
    @InjectModel(Document.name)
    private readonly documentModel: Model<Document>,
    @InjectModel(Message.name)
    private readonly chatModel: Model<Message>,
    private readonly ragService: RagService,
  ) {}
  async askQuestion(documentId: string, userId: string, question: string) {
    return this.ragService.generateResponse(documentId, userId, question);
  }
  async createConversation(documentId: string, userId: string) {
    const document = await this.documentModel.findOne({
      _id: documentId,
      userId,
    });
    if (!document) {
      throw new NotFoundException(
        `Document with ID ${documentId} not found for user ${userId}`,
      );
    }
    if (document.status !== 'processed') {
      throw new ConflictException(
        `Document with ID ${documentId} is not processed yet. Current status: ${document.status}`,
      );
    }
    const newConversation = await this.conversationModel.create({
      userId,
      documentId,
      title: document.title,
      lastMessage: new Date(),
    });
    return {
      success: true,
      message: 'Conversation created successfully',
      data: newConversation,
    };
  }
  async getAllConversations(userId: string) {
    const conversations = await this.conversationModel.find({ userId });
    if (conversations.length === 0) {
      return {
        success: true,
        message: ' No conversations found for the user',
        data: [],
      };
    }
    return {
      success: true,
      message: 'Conversation fetched successfully',
      data: conversations,
    };
  }
  async renameConversation({
    conversationId,
    title,
    userId,
  }: {
    conversationId: string;
    title: string;
    userId: string;
  }) {
    const conversation = await this.conversationModel.findOneAndUpdate(
      { _id: conversationId, userId },
      { $set: { title } },
      { new: true },
    );
    if (!conversation) {
      throw new NotFoundException(
        `Conversation with ID ${conversationId} not found for user ${userId}`,
      );
    }
    return conversation;
  }
  async deleteConversation(data: { conversationId: string; userId: string }) {
    const { conversationId, userId } = data;
    const conversation = await this.conversationModel.findOneAndDelete({
      _id: conversationId,
      userId,
    });
    if (!conversation) {
      throw new NotFoundException(
        `Conversation with ID ${conversationId} not found for user ${userId}`,
      );
    }
    return {
      success: true,
      message: 'conversation deleted successfully',
    };
  }
  async sendMessage(conversationId: string, question: string, userId: string) {
    try {
      if (
        typeof conversationId !== 'string' ||
        typeof question !== 'string' ||
        typeof userId !== 'string'
      ) {
        throw new Error(
          'Invalid input types. Expected strings for conversationId, question, and userId.',
        );
      }
      const conversation = await this.conversationModel.findOne({
        _id: conversationId,
        userId,
      });
      if (!conversation) {
        throw new NotFoundException(
          `Conversation with ID ${conversationId} not found for user ${userId}`,
        );
      }
      const chatHistory = await this.getRecentMessages(conversationId);
      const documentId = conversation.documentId.toString();
      const userMessage = await this.chatModel.create({
        conversationId,
        role: MessageRole.USER,
        content: question,
        sources: [],
      });
      const response = await this.ragService.generateResponse(
        documentId,
        userId,
        question,
        chatHistory,
      );
      const systemMessage = await this.chatModel.create({
        conversationId,
        role: MessageRole.ASSISTANT,
        content: response.answer,
        sources: response.sources.map((source) => ({
          ...source,
          text: String(source.text),
          pageNumber: Number(source.pageNumber),
          chunkIndex: Number(source.chunkIndex),
        })),
      });
      conversation.lastMessage = new Date();
      return {
        success: true,
        message: 'Message sent successfully',
        data: {
          userMessage,
          systemMessage,
        },
      };
    } catch (error: any) {
      throw new Error(`Failed to send message: ${error}`);
    }
  }
  async getConversationMessages(conversationId: string, userId: string) {
    try {
      const conversationMessages = await this.chatModel.find({
        conversationId,
      });
      if (conversationMessages.length === 0) {
        return {
          success: true,
          message: 'No messages found for the conversation',
          data: [],
        };
      }
      return {
        success: true,
        message: 'Messages retrieved successfully',
        data: conversationMessages,
      };
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to retrieve messages for the conversation',
      );
    }
  }
  private async getRecentMessages(
    conversationId: string,
  ): Promise<historyMessage[]> {
    try {
      const recentMessages = await this.chatModel
        .find({ conversationId })
        .sort({ createdAt: -1, _id: -1 })
        .limit(10)
        .lean();
      return recentMessages.reverse().map((message) => ({
        role: message.role,
        content: message.content,
      }));
    } catch (error) {
      throw new InternalServerErrorException(
        `Failed to retrieve recent messages for conversation ${conversationId}: ${error}`,
      );
    }
  }
}
