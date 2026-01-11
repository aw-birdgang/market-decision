import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { ScheduleModule } from '@nestjs/schedule';
import { IndicatorCalculationProcessor } from './processors/indicator-calculation.processor';
import { CalculateIndicatorsUseCase } from './application/calculate-indicators.usecase';
import {
  PrismaMetricRepository,
  PrismaIndicatorRepository,
  PrismaAssetRepository,
} from '@market-decision/data';
import { MetricRepository, IndicatorRepository, AssetRepository } from '@market-decision/core';
import { RsiCalculator, MacdCalculator, MaCalculator, VolumeCalculator, AtrCalculator } from './domain/calculators';
import { METRIC_REPOSITORY_TOKEN, INDICATOR_REPOSITORY_TOKEN, ASSET_REPOSITORY_TOKEN } from '../../infrastructure/repositories/repository.tokens';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    BullModule.registerQueue({
      name: 'indicator-calculation',
    }),
  ],
  providers: [
    IndicatorCalculationProcessor,
    CalculateIndicatorsUseCase,
    {
      provide: ASSET_REPOSITORY_TOKEN,
      useClass: PrismaAssetRepository,
    },
    {
      provide: METRIC_REPOSITORY_TOKEN,
      useClass: PrismaMetricRepository,
    },
    {
      provide: INDICATOR_REPOSITORY_TOKEN,
      useClass: PrismaIndicatorRepository,
    },
    // Calculators
    RsiCalculator,
    MacdCalculator,
    MaCalculator,
    VolumeCalculator,
    AtrCalculator,
    {
      provide: 'RSI_CALCULATOR',
      useClass: RsiCalculator,
    },
    {
      provide: 'MACD_CALCULATOR',
      useClass: MacdCalculator,
    },
    {
      provide: 'MA_CALCULATOR',
      useClass: MaCalculator,
    },
    {
      provide: 'VOLUME_CALCULATOR',
      useClass: VolumeCalculator,
    },
    {
      provide: 'ATR_CALCULATOR',
      useClass: AtrCalculator,
    },
  ],
  exports: [METRIC_REPOSITORY_TOKEN, INDICATOR_REPOSITORY_TOKEN],
})
export class IndicatorCalculationModule {}
