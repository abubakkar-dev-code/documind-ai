import { forwardRef, Module } from '@nestjs/common';
import { SessionService } from './session.service.js';
import { MongooseModule } from '@nestjs/mongoose';
import { sessionSchema, Session } from './schemas/session.schema.js';
import { SessionController } from './session.controller.js';
import { AuthModule } from '../auth/auth.module.js';

@Module({
  imports: [
    forwardRef(() => AuthModule),
    MongooseModule.forFeature([{ name: Session.name, schema: sessionSchema }]),
  ],
  controllers: [SessionController],
  providers: [SessionService],
  exports: [SessionService],
})
export class SessionModule {}
