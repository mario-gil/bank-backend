// src/main.ts
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';
import * as session from 'express-session';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);

  // Configurar CORS
  app.enableCors({
    origin: configService.get('CORS_ORIGIN', 'http://localhost:4200').split(','),
    credentials: true,
  });

  // Configurar sesiones
  app.use(
    session({
      secret: configService.get('SESSION_SECRET', 'default-secret-bank'),
      resave: false,
      saveUninitialized: false,
      cookie: {
        maxAge: 24 * 60 * 60 * 1000, // 24 horas
        secure: configService.get('NODE_ENV') === 'production',
        httpOnly: true,
      },
    }),
  );

  // Configurar prefijo global
  app.setGlobalPrefix('api');

  // Configurar ValidationPipe global
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const port = configService.get('PORT', 3000);
  await app.listen(port);
  
  console.log(`🚀 Servidor bancario corriendo en: http://localhost:${port}`);
  console.log(`📊 API disponible en: http://localhost:${port}/api`);
  console.log(`🎯 CORS habilitado para: ${configService.get('CORS_ORIGIN')}`);
}
bootstrap();