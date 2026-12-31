import { FactoryProvider } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Groq from 'groq-sdk';

export const GroqProvider: FactoryProvider = {
  provide: 'GROQ',
  inject: [ConfigService],
  useFactory: (configService: ConfigService) => {
    return new Groq({
      apiKey: configService.getOrThrow<string>('GROQ_API'),
    });
  },
};
