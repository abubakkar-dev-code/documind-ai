import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AuthModule } from './auth/auth.module.js';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { UsersModule } from './users/users.module.js';
import { SessionModule } from './session/session.module.js';
import { DocumentModule } from './document/document.module.js';
import { DocumentProcessingModule } from './document-processing/document-processing.module.js';
import { EmbeddingModule } from './embedding/embedding.module.js';
import { QdrantModule } from './qdrant/qdrant.module.js';
import { SemanticSearchModule } from './semantic-search/semantic-search.module.js';
import { GroqModule } from './groq/groq.module.js';
import { RagModule } from './rag/rag.module.js';
import { ChatModule } from './chat/chat.module.js';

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
    DocumentProcessingModule,
    EmbeddingModule,
    QdrantModule,
    SemanticSearchModule,
    GroqModule,
    RagModule,
    ChatModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
