import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { json, urlencoded } from 'express';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from './prisma/prisma.service';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });

  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  const config = app.get(ConfigService);
  const port = config.get<number>('PORT', 3020);
  const maxMb = config.get<number>('MAX_FILE_SIZE_MB', 600);

  // apenas para segurança em payloads não-multipart (ex.: /meta)
  app.use(json({ limit: `${maxMb}mb` }));
  app.use(urlencoded({ extended: true, limit: `${maxMb}mb` }));

  // Configurar hooks de shutdown do Prisma
  const prisma = app.get(PrismaService);
  await prisma.enableShutdownHooks(app);

  await app.listen(port);
  // eslint-disable-next-line no-console
  console.log(`Storage up on http://localhost:${port}`);
}
bootstrap();
