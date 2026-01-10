import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { BullModule } from '@nestjs/bullmq';
import { DataCollectionModule } from './features/data-collection/data-collection.module';
import { IndicatorCalculationModule } from './features/indicator-calculation/indicator-calculation.module';
import { SignalEvaluationModule } from './features/signal-evaluation/signal-evaluation.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env'],
    }),
    BullModule.forRoot({
      connection: {
        host: process.env.REDIS_HOST || 'localhost',
        port: parseInt(process.env.REDIS_PORT || '6379'),
      },
    }),
    DataCollectionModule,
    IndicatorCalculationModule,
    SignalEvaluationModule,
  ],
})
export class AppModule {}

