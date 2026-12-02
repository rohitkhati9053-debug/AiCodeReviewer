import { z } from 'zod';

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'), PORT: z.coerce.number().default(4000),
  CLIENT_URL: z.string().url().default('http://localhost:3000'), CORS_ORIGINS: z.string().default('http://localhost:3000'),
  MONGO_URI: z.string().min(1), REDIS_URL: z.string().optional(), GEMINI_API_KEY: z.string().min(1), GEMINI_MODEL: z.string().default('gemini-2.5-flash'),
  JWT_ACCESS_SECRET: z.string().min(32), JWT_REFRESH_SECRET: z.string().min(32), BCRYPT_COST: z.coerce.number().int().min(10).max(14).default(12),
  SWAGGER_ENABLED: z.enum(['true', 'false']).default('true')
});
export type Environment = z.infer<typeof schema>;
export function validateEnvironment(value: Record<string, unknown>): Environment { const result = schema.safeParse(value); if (!result.success) throw new Error(`Invalid environment: ${result.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`).join(', ')}`); return result.data; }
