import { Module } from '@nestjs/common';
import { IndicatorController } from './presentation/indicator.controller';
import { GetIndicatorsUseCase } from './application/get-indicators.usecase';
import { GetLatestIndicatorUseCase } from './application/get-latest-indicator.usecase';
import { PrismaIndicatorRepository } from '@market-decision/data';
import { IndicatorRepository } from '@market-decision/core';
import { INDICATOR_REPOSITORY_TOKEN } from './indicator.tokens';

@Module({
  controllers: [IndicatorController],
  providers: [
    GetIndicatorsUseCase,
    GetLatestIndicatorUseCase,
    {
      provide: INDICATOR_REPOSITORY_TOKEN,
      useClass: PrismaIndicatorRepository,
    },
  ],
  exports: [INDICATOR_REPOSITORY_TOKEN],
})
export class IndicatorModule {}

