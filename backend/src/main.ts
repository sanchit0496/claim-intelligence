import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

/**
 * Application entry point. Enables CORS so the Vite dev server
 * (running on a different port) can call this API directly if the
 * Vite proxy isn't used.
 */
async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors();
  await app.listen(3000);
  console.log('Backend running on http://localhost:3000');
}

bootstrap();
