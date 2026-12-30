import { forwardRef, Module } from '@nestjs/common';
import { AuthController } from './auth.controller.js';
import { UsersModule } from '../users/users.module.js';
import { AuthService } from './auth.service.js';
import { TokenService } from './token.service.js';
import { AuthGuard } from './guards/auth/auth.guard.js';
import { SessionModule } from '../session/session.module.js';

@Module({
  imports: [forwardRef(() => SessionModule), UsersModule],
  controllers: [AuthController],
  providers: [AuthService, TokenService, AuthGuard],
  exports: [TokenService, AuthGuard],
})
export class AuthModule {}
