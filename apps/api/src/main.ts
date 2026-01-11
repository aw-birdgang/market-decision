import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { ValidationPipe } from '@nestjs/common';
import { prisma } from '@market-decision/data';

async function bootstrap() {
  // DB 연결 확인
  try {
    await prisma.$connect();
    console.log('✅ Database connected successfully');
    
    // 간단한 쿼리로 연결 테스트
    const assetCount = await prisma.asset.count();
    console.log(`📊 Current assets in database: ${assetCount}`);
  } catch (error) {
    console.error('❌ Failed to connect to database:', error);
    process.exit(1);
  }

  const app = await NestFactory.create(AppModule);
  
  // CORS 설정
  app.enableCors({
    origin: process.env.CORS_ORIGIN || '*',
    credentials: true,
  });

  // Global prefix
  app.setGlobalPrefix('api');

  // Global pipes
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Global filters
  app.useGlobalFilters(new HttpExceptionFilter());

  // Global interceptors
  app.useGlobalInterceptors(
    new LoggingInterceptor(),
    new TransformInterceptor(),
  );

  // Swagger 설정
  const config = new DocumentBuilder()
    .setTitle('Market Decision API')
    .setDescription('Crypto & Stock Market Decision Support Platform API')
    .setVersion('0.2.0')
    .addTag('users', '사용자 관리')
    .addTag('assets', '자산 관리')
    .addTag('watchlists', '관심 자산 관리')
    .addTag('dashboard', '대시보드')
    .addTag('metrics', '메트릭 조회')
    .addTag('indicators', '지표 조회')
    .addTag('signals', '시그널 조회')
    .addTag('consensus', '합의도 조회')
    .addBearerAuth()
    .build();
  
  const document = SwaggerModule.createDocument(app, config, {
    extraModels: [],
  });
  SwaggerModule.setup('api/docs', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
      tagsSorter: 'alpha',
      operationsSorter: 'alpha',
    },
  });

  const port = process.env.PORT || 3000;
  await app.listen(port);
  
  console.log(`🚀 API server is running on: http://localhost:${port}/api`);
  console.log(`📚 Swagger docs available at: http://localhost:${port}/api/docs`);
}

bootstrap();

