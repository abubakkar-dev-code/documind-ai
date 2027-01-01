import {
  Inject,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Groq from 'groq-sdk';

@Injectable()
export class GroqService {
  constructor(
    @Inject('GROQ') private readonly groqClient: Groq,
    private readonly configService: ConfigService,
  ) {}
  async generateResponse(systemPrompt: string, userPrompt: string) {
    const response = await this.groqClient.chat.completions.create({
      model: this.configService.getOrThrow<string>('GROQ_MODEL'),
      messages: [
        {
          role: 'system',
          content: systemPrompt,
        },
        {
          role: 'user',
          content: userPrompt,
        },
      ],
      temperature: 0.2,
      max_completion_tokens: 2048,
    });
    const answer = response.choices?.[0]?.message?.content;
    if (!answer?.trim()) {
      throw new InternalServerErrorException('Failed to generate AI response');
    }
    return answer;
  }
}
