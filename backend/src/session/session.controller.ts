import {
  Controller,
  Delete,
  Get,
  Param,
  Req,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { SessionService } from './session.service.js';
import { AuthGuard } from '../auth/guards/auth/auth.guard.js';
import type { AuthenticatedRequest } from '../auth/auth.controller.js';
import { Request } from 'express';
import { success } from 'zod';

@Controller('session')
export class SessionController {
  constructor(private readonly sessionService: SessionService) {}
  @UseGuards(AuthGuard)
  @Get()
  async getSessions(@Req() request: AuthenticatedRequest) {
    if (!request.user || !request.user.sessionId || !request.user.userId) {
      throw new UnauthorizedException('Unauthorized please login to access');
    }
    const sessions = await this.sessionService.findAllSession(
      request.user.userId,
    );
    for (const session of sessions) {
      if (session._id.toString() === request.user?.sessionId) {
        session.isCurrentSession = true;
      }
    }
    return {
      success: true,
      data: sessions,
    };
  }
  @UseGuards(AuthGuard)
  @Delete('revoke')
  async revokeAllSession(@Req() request: AuthenticatedRequest) {
    if (
      !request.user ||
      !request.user.sessionId ||
      !request.user.userId ||
      typeof request.user.sessionId !== 'string'
    ) {
      throw new UnauthorizedException('Unauthorized please login to access');
    }
    const revokedSessions = await this.sessionService.getActiveSession({
      userId: request.user?.userId,
      sessionId: request.user?.sessionId,
    });
    return {
      success: true,
      message: 'revoked all sessions successfully',
      data: revokedSessions,
    };
  }
  @UseGuards(AuthGuard)
  @Delete(':sessionId')
  async revokeSession(
    @Req() request: AuthenticatedRequest,
    @Param('sessionId') sessionId: string,
  ) {
    if (!request.user || !request.user.sessionId || !request.user.userId) {
      throw new UnauthorizedException('Unauthorized please login to access');
    }
    const session = await this.sessionService.findSession({
      sessionId: sessionId,
      userId: request.user.userId,
    });
    if (session.revokedAt !== null) {
      throw new UnauthorizedException(
        'Invalid session or session has been revoked',
      );
    }
    session.revokedAt = new Date(Date.now());
    await session.save();
    return {
      message: 'Session revoked successfully',
      data: session,
    };
  }
}
