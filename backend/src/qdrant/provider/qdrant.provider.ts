import { FactoryProvider } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { QdrantClient } from '@qdrant/js-client-rest';

export const QdrantProvider: FactoryProvider<QdrantClient> = {
  provide: 'QDRANT',
  inject: [ConfigService],
  useFactory: (configService: ConfigService) => {
    return new QdrantClient({
      apiKey: configService.getOrThrow<string>('QDRANT_API_KEY'),
      url: configService.getOrThrow<string>('QDRANT_URL'),
    });
  },
};
