import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaExceptionFilter } from './common/filter/prisma-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Global prefix
  app.setGlobalPrefix('api');

  // Config Service
  const configService = app.get(ConfigService);
  const origins = configService.get<string>('CORS_ORIGIN');

  // Enable CORS (dynamic)
  app.enableCors({
    origin: origins
      ? origins.split(',')
      : ['http://localhost:3000', 'http://localhost:3001'],
    credentials: true,
  });
  
    app.useGlobalFilters(new PrismaExceptionFilter());


  // Global Validation Pipe (advanced)
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      stopAtFirstError: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // Keep same port
  const port = process.env.PORT || 4000;
  await app.listen(port);

  console.log(`🚀 Mahazen API running on http://localhost:${port}`);
}

bootstrap();
