import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AuthModule } from './auth/auth.module.js';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { UsersModule } from './users/users.module.js';
import { SessionModule } from './session/session.module.js';
import { DocumentModule } from './document/document.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        uri: configService.getOrThrow<string>('MONGO_DB_URL'),
        onConnectionCreate: (connection) => {
          connection.on('connected', () => {
            console.log('MongoDB connected');
          });
          (connection.on('disconnected', () =>
            console.log('MongoDB disconnected'),
          ),
            connection.on('error', (error) => {
              console.error('MongoDB connection error:', error);
            }));
          return connection;
        },
      }),
    }),
    AuthModule,
    UsersModule,
    SessionModule,
    DocumentModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
