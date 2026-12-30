import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Post,
  Req,
  Res,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { RegisterDto } from './dto/register.dto.js';
import { AuthService } from './auth.service.js';
import { loginDto } from './dto/login.dto.js';
import { AuthGuard } from './guards/auth/auth.guard.js';
import type { Request, Response } from 'express';
import { jwt } from 'zod';
import { SessionService } from '../session/session.service.js';

export interface AuthenticatedRequest extends Request {
  user: {
    userId: string;
    email: string;
    iat: number;
    exp: number;
    sessionId?: string;
  };
}

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly sessionService: SessionService,
  ) {}
  @Post('register')
  async register(@Body() body: RegisterDto) {
    return this.authService.register(body);
  }
  @Post('login')
  async login(
    @Body() body: loginDto,
    @Res({ passthrough: true }) response: Response,
    @Req() request: Request,
  ) {
    const result = await this.authService.login(request, body);
    if (!('access_token' in result) || !('refresh_token' in result)) {
      throw new UnauthorizedException(result.message ?? 'Login failed');
    }

    response.cookie('access_token', result.access_token, {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      path: '/',
      maxAge: 15 * 60 * 1000,
    });
    response.cookie('refresh_token', result.refresh_token, {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    return {
      success: true,
      message: 'Login successful',
      data: result.newSession,
    };
  }
  @UseGuards(AuthGuard)
  @Get('profile')
  profile(@Req() request: AuthenticatedRequest) {
    return {
      success: true,
      data: request.user,
    };
  }

  @Post('refresh')
  @HttpCode(200)
  async refreshToken(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const token = req.cookies.refresh_token;
    if (!token) {
      throw new UnauthorizedException('refresh token not found');
    }
    const result = await this.authService.verifyRefreshToken(token);
    if (!('accessToken' in result) || !('refreshToken' in result)) {
      throw new UnauthorizedException(result.message ?? 'Token refresh failed');
    }

    res.cookie('access_token', result.accessToken, {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      path: '/',
      maxAge: 15 * 60 * 1000,
    });
    res.cookie('refresh_token', result.refreshToken, {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    return {
      success: true,
      message: 'Access token refreshed successfully',
    };
  }
  @UseGuards(AuthGuard)
  @Post('logout')
  async logout(
    @Req() request: AuthenticatedRequest,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { userId, sessionId } = request.user;
    if (!userId || !sessionId) {
      throw new UnauthorizedException('Unauthorized,please login to access');
    }
    const sessions = await this.sessionService.findSession({
      sessionId,
      userId,
    });
    if (sessions._id.toString() === sessionId) {
      sessions.revokedAt = new Date(Date.now());
    }
    await sessions.save();
    res.clearCookie('access_token');
    res.clearCookie('refresh_token');
    return res.status(200).json({
      success: true,
      message: 'Logout successful',
    });
  }
  @UseGuards(AuthGuard)
  @Delete('logout-all')
  async logoutAll(
    @Req() request: AuthenticatedRequest,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { userId, sessionId } = request.user;
    if (!userId || !sessionId) {
      throw new UnauthorizedException('Unauthorized,please login to access');
    }
    const sessions = await this.sessionService.getActiveSession({
      userId,
    });
    res.clearCookie('access_token');
    res.clearCookie('refresh_token');
    return {
      success: true,
      message: 'Logout all devices successful',
    };
  }
}
