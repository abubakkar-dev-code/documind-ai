import { GoogleGenAI } from '@google/genai';
import { FactoryProvider } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export const GeminiProvider: FactoryProvider<GoogleGenAI> = {
  provide: 'GEMINI',
  inject: [ConfigService],
  useFactory: (configService: ConfigService): GoogleGenAI => {
    const apiKey = configService.getOrThrow<string>('embeddingAPi');
    return new GoogleGenAI({
      apiKey: apiKey,
    });
  },
};
