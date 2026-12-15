import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createProxyMiddleware } from 'http-proxy-middleware';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    logger: ['log', 'error', 'warn', 'debug', 'verbose'],
  });

  const config = app.get(ConfigService);
  const port = config.get<number>('PORT', 3001);
  const proxyTarget = config.get<string>('EXISTING_API_URL', 'http://localhost:3000');

  // Proxy legacy /api/v1 routes to the existing Express server
  app.use('/api/v1', createProxyMiddleware({ target: proxyTarget, changeOrigin: true }));

  await app.listen(port);
  Logger.log(`Gateway listening on ${port}`);
}

bootstrap();
