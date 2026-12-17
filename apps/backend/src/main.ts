import { BadRequestException, RequestMethod, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { EnvironmentVariables } from './config/env.validation';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get<ConfigService<EnvironmentVariables, true>>(ConfigService);

  // Security headers on every response
  app.use(helmet());

  // Only our three websites may call the backend from a browser
  app.enableCors({
    origin: config
      .get('CORS_ORIGINS', { infer: true })
      .split(',')
      .map((origin) => origin.trim()),
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    credentials: true, // needed for login cookies (Stage 8)
  });

  // Every endpoint starts with /v1, except the health check
  app.setGlobalPrefix('v1', {
    exclude: [{ path: 'health/db', method: RequestMethod.GET }],
  });

  // Check every request body against its DTO
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // remove fields that are not in the DTO
      forbidNonWhitelisted: true, // reject requests that send unknown fields
      transform: true, // turn the body into the DTO class, with the right types
      exceptionFactory: (errors) => {
        const fieldErrors: Record<string, string> = {};
        const collectErrors = (validationErrors: typeof errors, parent = '') => {
          for (const error of validationErrors) {
            const field = parent ? `${parent}.${error.property}` : error.property;
            const messages = Object.values(error.constraints ?? {});
            if (messages.length > 0) fieldErrors[field] = messages[0];
            collectErrors(error.children ?? [], field);
          }
        };
        collectErrors(errors);
        return new BadRequestException({
          message: Object.values(fieldErrors),
          fieldErrors,
        });
      },
    }),
  );

  // Close the database connection cleanly when the server stops
  app.enableShutdownHooks();

  await app.listen(config.get('PORT', { infer: true }));
}
void bootstrap();
