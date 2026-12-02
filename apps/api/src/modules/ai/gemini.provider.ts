import { BadGatewayException, HttpException, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { reviewSchema, type Review } from '@reviewly/shared';
import type { AiProvider, ReviewInput } from './ai.provider';

@Injectable()
export class GeminiProvider implements AiProvider {
  private readonly logger = new Logger(GeminiProvider.name);
  private readonly client: GoogleGenerativeAI;
  constructor(private readonly config: ConfigService) { this.client = new GoogleGenerativeAI(config.getOrThrow('GEMINI_API_KEY')); }

  async review(input: ReviewInput): Promise<Review> {
    let lastError: unknown;
    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        const model = this.client.getGenerativeModel({ model: this.config.get<string>('GEMINI_MODEL') ?? 'gemini-2.5-flash', generationConfig: { responseMimeType: 'application/json' } });
        const result = await Promise.race([model.generateContent(this.prompt(input)), new Promise<never>((_, reject) => setTimeout(() => reject(new Error('AI_TIMEOUT')), 30_000))]);
        return reviewSchema.parse(JSON.parse(result.response.text()));
      } catch (error) {
        lastError = error; this.logger.warn({ attempt, error }, 'Gemini attempt failed');
        if (String(error).toLowerCase().includes('quota')) throw new HttpException({ message: 'AI quota exceeded. Try again later.', code: 'AI_QUOTA' }, 429);
      }
    }
    throw new BadGatewayException({ message: String(lastError).includes('AI_TIMEOUT') ? 'The AI provider timed out' : 'The AI response could not be validated', code: 'AI_UNAVAILABLE' });
  }
  private prompt(input: ReviewInput): string { return `You are a senior code reviewer. Review this ${input.language} code in ${input.mode} mode. Return JSON only with score (0-100), summary, language, issues [{severity: critical|warning|info, line, title, explanation, suggestedFix}], and improvedCode. Do not include markdown.\n\n${input.code}`; }
}
