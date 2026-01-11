import { Module } from '@nestjs/common';
import { BullModule, getQueueToken } from '@nestjs/bullmq';
import { ScheduleModule } from '@nestjs/schedule';
import { Queue } from 'bullmq';
import { DataCollectionProcessor } from './processors/data-collection.processor';
import { CollectDataUseCase } from './application/collect-data.usecase';
import { NormalizeMetricUseCase } from './application/normalize-metric.usecase';
import { PrismaAssetRepository, PrismaMetricRepository } from '@market-decision/data';
import { ASSET_REPOSITORY_TOKEN, METRIC_REPOSITORY_TOKEN } from '../../infrastructure/repositories/repository.tokens';
import { BinanceAdapter } from './infrastructure/adapters/binance';
import { UpbitAdapter } from './infrastructure/adapters/upbit';
import { AlphaVantageAdapter } from './infrastructure/adapters/alpha-vantage';
import { KoreaInvestmentAdapter } from './infrastructure/adapters/korea-investment';
import { BullMQQueueAdapter } from './infrastructure/adapters/bullmq-queue.adapter';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    BullModule.registerQueue({
      name: 'data-collection',
    }),
  ],
  providers: [
    DataCollectionProcessor,
    CollectDataUseCase,
    NormalizeMetricUseCase,
    {
      provide: ASSET_REPOSITORY_TOKEN,
      useClass: PrismaAssetRepository,
    },
    {
      provide: METRIC_REPOSITORY_TOKEN,
      useClass: PrismaMetricRepository,
    },
    // Crypto Adapters
    BinanceAdapter,
    UpbitAdapter,
    {
      provide: 'BINANCE_ADAPTER',
      useClass: BinanceAdapter,
    },
    {
      provide: 'UPBIT_ADAPTER',
      useClass: UpbitAdapter,
    },
    // Stock Adapters
    {
      provide: 'ALPHA_VANTAGE_ADAPTER',
      useFactory: () => {
        const apiKey = process.env.ALPHA_VANTAGE_API_KEY;
        if (!apiKey) {
          console.warn('ALPHA_VANTAGE_API_KEY is not set. Stock data collection for US stocks will not work.');
          // API Key가 없어도 Adapter는 생성하되, 사용 시 에러 발생
          return new AlphaVantageAdapter('');
        }
        return new AlphaVantageAdapter(apiKey);
      },
    },
    {
      provide: 'KOREA_INVESTMENT_ADAPTER',
      useFactory: () => {
        const appKey = process.env.KIS_APP_KEY;
        const appSecret = process.env.KIS_APP_SECRET;
        if (!appKey || !appSecret) {
          console.warn('KIS_APP_KEY or KIS_APP_SECRET is not set. Stock data collection for Korean stocks will not work.');
          // API Key가 없어도 Adapter는 생성하되, 사용 시 에러 발생
          return new KoreaInvestmentAdapter('', '');
        }
        return new KoreaInvestmentAdapter(appKey, appSecret);
      },
    },
    // Queue adapter
    {
      provide: 'DATA_COLLECTION_QUEUE',
      useFactory: (queue: Queue) => new BullMQQueueAdapter(queue),
      inject: [getQueueToken('data-collection')],
    },
  ],
  exports: [ASSET_REPOSITORY_TOKEN, METRIC_REPOSITORY_TOKEN],
})
export class DataCollectionModule {}
