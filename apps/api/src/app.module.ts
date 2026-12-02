import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { LoggerModule } from 'nestjs-pino';
import { validateEnvironment } from './config';
import { AuthModule } from './modules/auth/auth.module'; import { UsersModule } from './modules/users/users.module'; import { ChatsModule } from './modules/chats/chats.module'; import { ReviewsModule } from './modules/reviews/reviews.module'; import { AiModule } from './modules/ai/ai.module'; import { CacheModule } from './modules/cache/cache.module'; import { HealthModule } from './modules/health/health.module';

@Module({ imports: [
  ConfigModule.forRoot({ isGlobal: true, validate: validateEnvironment }), LoggerModule.forRoot({ pinoHttp: { level: process.env.NODE_ENV === 'production' ? 'info' : 'debug', redact: ['req.headers.cookie', 'req.headers.authorization'] } }),
  MongooseModule.forRootAsync({ inject: [ConfigService], useFactory: (config: ConfigService) => ({ uri: config.getOrThrow<string>('MONGO_URI') }) }),
  ThrottlerModule.forRoot([{ name: 'global', ttl: 900_000, limit: 100 }]), UsersModule, AuthModule, ChatsModule, AiModule, CacheModule, ReviewsModule, HealthModule
], providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }] })
export class AppModule {}
