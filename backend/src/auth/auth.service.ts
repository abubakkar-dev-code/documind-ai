import { Injectable, Req, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service.js';
import { RegisterDto } from './dto/register.dto.js';
import * as bcrypt from 'bcrypt';
import { loginDto } from './dto/login.dto.js';
import { TokenService } from './token.service.js';
import { ConfigService } from '@nestjs/config';
import jwt from 'jsonwebtoken';
import { SessionService } from '../session/session.service.js';
import type { Request } from 'express';
import mongoose from 'mongoose';
import { createHash, randomUUID, timingSafeEqual } from 'crypto';

@Injectable()
export class AuthService {
  constructor(
    private readonly sessionService: SessionService,
    private readonly usersService: UsersService,
    private readonly tokenService: TokenService,
    private readonly configService: ConfigService,
  ) {}
  async register(data: RegisterDto) {
    try {
      const existingUser = await this.usersService.findByEmail(data.email);
      if (existingUser) {
        return {
          success: false,
          message: 'Email already exists',
        };
      }
      const hashedPassword = await bcrypt.hash(data.password, 12);
      const newUser = await this.usersService.createUser({
        name: data.name,
        email: data.email,
        password: hashedPassword,
      });
      return {
        success: true,
        message: 'User registered successfully',
        data: newUser,
      };
    } catch (error) {
      return {
        success: false,
        message: `An error occurred while registering the user: ${error}`,
      };
    }
  }
  async login(req: Request, data: loginDto) {
    try {
      const userAgent = req.headers['user-agent'];
      const ipAddress = req.ip;
      const sessionId = new mongoose.Types.ObjectId();
      const jti = randomUUID();
      const user = await this.usersService.findByEmail(data.email);
      if (!user) {
        return {
          success: false,
          message: 'User not found with the provided email',
        };
      }
      const isPasswordValid = await bcrypt.compare(
        data.password,
        user.password,
      );
      if (!isPasswordValid) {
        return {
          success: false,
          message: 'Invalid credentials. Please check your email and password.',
        };
      }
      const access_secret =
        this.configService.getOrThrow<string>('JWT_ACCESS_SECRET');
      const refresh_secret =
        this.configService.getOrThrow<string>('JWT_REFRESH_SECRET');
      const access_token = this.tokenService.generateToken(
        {
          userId: user._id.toString(),
          email: user.email.toString(),
          sessionId: sessionId.toString(),
        },
        access_secret,
        '15m',
      );
      const refresh_token = this.tokenService.generateToken(
        {
          userId: user._id.toString(),
          email: user.email.toString(),
          sessionId: sessionId.toString(),
          jti: jti.toString(),
        },
        refresh_secret,
        '7d',
      );
      const refreshTokenHash = createHash('sha256')
        .update(refresh_token)
        .digest('hex');
      const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
      const newSession = await this.sessionService.createSession({
        sessionId: sessionId.toString(),
        userId: user._id.toString(),
        refreshTokenHash,
        jti,
        userAgent: userAgent?.toString() ?? '',
        ipAddress: ipAddress?.toString() ?? '',
        expiresAt,
      });
      return {
        access_token,
        refresh_token,
        newSession,
      };
    } catch (error) {
      return {
        success: false,
        message: `An error occurred while logging in: ${error}`,
      };
    }
  }
  async verifyRefreshToken(token: string) {
    try {
      const decoded = this.tokenService.verifyRefreshToken(token);
      if (!decoded || typeof decoded === 'string') {
        throw new UnauthorizedException('Invalid refresh Token');
      }
      const existingSession = await this.sessionService.findSession({
        sessionId: decoded.sessionId,
        userId: decoded.userId,
      });
      if (existingSession.revokedAt != null) {
        throw new UnauthorizedException('Invalid or revoked session');
      }
      if (existingSession.expiresAt <= new Date(Date.now())) {
        throw new UnauthorizedException('Invalid or expired refresh token');
      }
      if (existingSession.currentJti !== decoded.jti) {
        throw new UnauthorizedException('Invalid jwt refresh token');
      }
      const incomingTokenHash = createHash('sha256')
        .update(token)
        .digest('hex');
      const incomingHash = Buffer.from(incomingTokenHash, 'hex');

      const storedHash = Buffer.from(existingSession.refreshTokenHash, 'hex');
      if (
        incomingHash.length !== storedHash.length ||
        !timingSafeEqual(incomingHash, storedHash)
      ) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      const accessToken = this.tokenService.generateToken(
        {
          userId: decoded.userId,
          email: decoded.email,
          sessionId: decoded.sessionId,
        },
        this.configService.getOrThrow<string>('JWT_ACCESS_SECRET'),
        '15m',
      );
      const newJti = randomUUID();
      const refreshToken = this.tokenService.generateToken(
        {
          userId: decoded.userId,
          email: decoded.email,
          sessionId: decoded.sessionId,
          jti: newJti.toString(),
        },
        this.configService.getOrThrow<string>('JWT_REFRESH_SECRET'),
        '7d',
      );
      const refreshTokenHash = createHash('sha256')
        .update(refreshToken)
        .digest('hex');
      await this.sessionService.rotateRefreshToken({
        sessionId: decoded.sessionId,
        userId: decoded.userId,
        oldJti: decoded.jti,
        oldRefreshTokenHash: incomingTokenHash,
        newJti: newJti,
        newRefreshTokenHash: refreshTokenHash,
      });
      return { accessToken, refreshToken };
    } catch (error) {
      return {
        success: false,
        message: `An error occurred: ${error}`,
      };
    }
  }
}
