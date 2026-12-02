import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { Logger } from 'nestjs-pino';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { ResponseInterceptor } from './common/interceptors/response.interceptor';

async function bootstrap(): Promise<void> {
  try {
    const app = await NestFactory.create(AppModule, { bufferLogs: true }); const config = app.get(ConfigService); app.useLogger(app.get(Logger));
    app.setGlobalPrefix('api/v1'); app.use(helmet()); app.use(compression()); app.use(cookieParser());
    const origins = config.getOrThrow<string>('CORS_ORIGINS').split(',').map((value) => value.trim());
    app.enableCors({ origin: origins, credentials: true }); app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
    app.useGlobalFilters(new HttpExceptionFilter()); app.useGlobalInterceptors(new ResponseInterceptor()); app.enableShutdownHooks();
    if (config.get<string>('SWAGGER_ENABLED') === 'true' && config.get<string>('NODE_ENV') !== 'production') { const document = SwaggerModule.createDocument(app, new DocumentBuilder().setTitle('Reviewly API').setVersion('2.0').addCookieAuth('access_token').build()); SwaggerModule.setup('api/docs', app, document); }
    await app.listen(config.get<number>('PORT') ?? 4000, '0.0.0.0');
  } catch (error) { process.stderr.write(`API failed to start: ${error instanceof Error ? error.message : 'Unknown error'}\n`); process.exitCode = 1; }
}
void bootstrap();
