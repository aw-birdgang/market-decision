import { Module } from '@nestjs/common';
import { MetricController } from './presentation/metric.controller';
import { GetMetricsUseCase } from './application/get-metrics.usecase';
import { GetLatestMetricUseCase } from './application/get-latest-metric.usecase';
import { PrismaMetricRepository } from '@market-decision/data';
import { MetricRepository } from '@market-decision/core';
import { METRIC_REPOSITORY_TOKEN } from './metric.tokens';

@Module({
  controllers: [MetricController],
  providers: [
    GetMetricsUseCase,
    GetLatestMetricUseCase,
    {
      provide: METRIC_REPOSITORY_TOKEN,
      useClass: PrismaMetricRepository,
    },
  ],
  exports: [METRIC_REPOSITORY_TOKEN],
})
export class MetricModule {}

