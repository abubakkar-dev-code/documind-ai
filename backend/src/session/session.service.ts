import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Session } from './schemas/session.schema.js';
import { Model, Types } from 'mongoose';
import { success } from 'zod';

@Injectable()
export class SessionService {
  constructor(
    @InjectModel(Session.name)
    private readonly sessionModel: Model<Session>,
  ) {}
  async createSession({
    sessionId,
    userId,
    refreshTokenHash,
    jti,
    userAgent,
    ipAddress,
    expiresAt,
  }: {
    sessionId: string;
    userId: string;
    refreshTokenHash: string;
    jti: string;
    userAgent: string;
    ipAddress: string;
    expiresAt: Date;
  }) {
    const newSession = await this.sessionModel.create({
      _id: sessionId,
      userId,
      refreshTokenHash,
      currentJti: jti,
      userAgent,
      ipAddress,
      expiresAt,
    });
    return newSession;
  }
  async findSession(data: { sessionId: string; userId: string }) {
    const existingSession = await this.sessionModel
      .findOne({
        _id: data.sessionId,
        userId: data.userId,
      })
      .select('+refreshTokenHash +currentJti');
    if (!existingSession) {
      throw new UnauthorizedException('Session not found');
    }

    return existingSession;
  }
  async findAllSession(userId: string) {
    const allSessions = await this.sessionModel.find({
      userId,
    });
    if (!allSessions) {
      throw new UnauthorizedException('No sessions found');
    }
    return allSessions;
  }
  async rotateRefreshToken(data: {
    sessionId: string;
    userId: string;
    oldJti: string;
    oldRefreshTokenHash: string;
    newJti: string;
    newRefreshTokenHash: string;
  }) {
    const result = await this.sessionModel.updateOne(
      {
        _id: data.sessionId,
        userId: data.userId,
        currentJti: data.oldJti,
        refreshTokenHash: data.oldRefreshTokenHash,
        revokedAt: null,
        expiresAt: { $gt: new Date() },
      },
      {
        $set: {
          currentJti: data.newJti,
          refreshTokenHash: data.newRefreshTokenHash,
          lastActiveAt: new Date(),
        },
      },
    );

    if (result.modifiedCount !== 1) {
      throw new UnauthorizedException(
        'Invalid or already rotated refresh token',
      );
    }
  }
  async getActiveSession(data: { userId: string; sessionId?: string }) {
    // const sessionIds = allSessions.forEach((sessions) => sessions._id);
    const revokedSessions = await this.sessionModel.updateMany(
      {
        userId: data.userId,
        _id: { $ne: new Types.ObjectId(data?.sessionId) },
        expiresAt: { $gt: new Date(Date.now()) },
      },
      {
        $set: {
          revokedAt: new Date(Date.now()),
        },
      },
    );
    return revokedSessions;
  }
  //
}
