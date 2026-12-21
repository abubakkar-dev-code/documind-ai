import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import jwt, { SignOptions } from 'jsonwebtoken';

@Injectable()
export class TokenService {
  constructor(private readonly configService: ConfigService) {}
  generateToken(
    payload: { userId: string; email: string; sessionId: string; jti?: string },
    secret: string,
    expiresIn: string,
  ) {
    return jwt.sign(payload, secret, {
      expiresIn: expiresIn as SignOptions['expiresIn'],
    });
  }
  verifyToken(token: string) {
    return jwt.verify(
      token,
      this.configService.getOrThrow<string>('JWT_ACCESS_SECRET'),
    );
  }
  verifyRefreshToken(token: string) {
    return jwt.verify(
      token,
      this.configService.getOrThrow<string>('JWT_REFRESH_SECRET'),
    );
  }
}
