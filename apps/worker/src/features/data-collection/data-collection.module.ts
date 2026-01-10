import { Module } from '@nestjs/common';
import { BullModule, getQueueToken } from '@nestjs/bullmq';
import { ScheduleModule } from '@nestjs/schedule';
import { Queue } from 'bullmq';
import { DataCollectionProcessor } from './processors/data-collection.processor';
import { CollectDataUseCase } from './application/collect-data.usecase';
import { NormalizeMetricUseCase } from './application/normalize-metric.usecase';
import { PrismaAssetRepository } from '../../infrastructure/repositories/prisma-asset.repository';
import { PrismaMetricRepository } from '../../infrastructure/repositories/prisma-metric.repository';
import { ASSET_REPOSITORY_TOKEN, METRIC_REPOSITORY_TOKEN } from '../../infrastructure/repositories/repository.tokens';
import { BinanceAdapter } from './infrastructure/adapters/binance';
import { UpbitAdapter } from './infrastructure/adapters/upbit';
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
    // Adapters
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
