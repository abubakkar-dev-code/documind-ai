import {
  Body,
  Controller,
  Delete,
  Get,
  InternalServerErrorException,
  Param,
  Patch,
  Post,
  Req,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '../auth/guards/auth/auth.guard.js';
import { ChatService } from './chat.service.js';
import type { AuthenticatedRequest } from '../auth/auth.controller.js';

@Controller('chat')
@UseGuards(AuthGuard)
export class ChatController {
  constructor(private readonly chatService: ChatService) {}
  @Post(':id/ask')
  async askQuestions(
    @Param('id') documentId: string,
    @Req() req: AuthenticatedRequest,
    @Body('question') question: string,
  ) {
    const userId = req.user?.userId;

    const result = await this.chatService.askQuestion(
      documentId,
      userId,
      question,
    );
    return {
      success: true,
      message: 'AI response generated successfully',
      data: result,
    };
  }
  @Post('/conversation')
  async createConversation(
    @Req() req: AuthenticatedRequest,
    @Body() body: { documentId: string; title?: string },
  ) {
    try {
      const userId = req.user?.userId;
      return await this.chatService.createConversation(body.documentId, userId);
    } catch (error) {
      throw new InternalServerErrorException(
        `Failed to create conversation ${error}`,
      );
    }
  }
  @Get('/conversations')
  async getAllConversations(@Req() req: AuthenticatedRequest) {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        throw new UnauthorizedException(
          'Unauthorized access,please login to access',
        );
      }
      return this.chatService.getAllConversations(userId);
    } catch (error) {
      throw new InternalServerErrorException(`Internal server error:${error}`);
    }
  }
  @Patch('/conversation/:id')
  async renameConversation(
    @Param('id') conversationId: string,
    @Body('title') title: string,
    @Req() req: AuthenticatedRequest,
  ) {
    try {
      const userId = req.user?.userId;
      const result = await this.chatService.renameConversation({
        conversationId,
        title,
        userId,
      });
      return {
        success: true,
        message: 'Conversation renamed successfully',
        data: result,
      };
    } catch (error) {
      throw new InternalServerErrorException(
        `Failed to rename conversation: ${error}`,
      );
    }
  }
  @Delete('conversation/:id')
  async deleteConversation(
    @Param('id') conversationId: string,
    @Req() req: AuthenticatedRequest,
  ) {
    return await this.chatService.deleteConversation({
      conversationId,
      userId: req.user?.userId,
    });
  }
  @Post('conversations/:id/messages')
  async sendMessageAI(
    @Param('id') conversationId: string,
    @Body() body: { question: string; userId: string },
    @Req() req: AuthenticatedRequest,
  ) {
    const userId = req.user?.userId;
    if (!userId) {
      throw new UnauthorizedException(
        'Unauthorized access,please login to access',
      );
    }
    return await this.chatService.sendMessage(
      conversationId,
      body.question,
      userId,
    );
  }
  @Get('conversations/:id/messages')
  async getAllMessages(
    @Param('id') conversationId: string,
    @Req() req: AuthenticatedRequest,
  ) {
    const userId = req.user?.userId;
    if (!userId) {
      throw new UnauthorizedException(
        'Unauthorized access,please login to access',
      );
    }
    return await this.chatService.getConversationMessages(
      conversationId,
      userId,
    );
  }
}
