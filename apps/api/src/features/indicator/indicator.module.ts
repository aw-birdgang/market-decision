import { Module } from '@nestjs/common';
import { IndicatorController } from './presentation/indicator.controller';
import { GetIndicatorsUseCase } from './application/get-indicators.usecase';
import { PrismaIndicatorRepository } from './infrastructure/repositories/prisma-indicator.repository';
import { IndicatorRepository } from '@market-decision/core';
import { INDICATOR_REPOSITORY_TOKEN } from './indicator.tokens';

@Module({
  controllers: [IndicatorController],
  providers: [
    GetIndicatorsUseCase,
    {
      provide: INDICATOR_REPOSITORY_TOKEN,
      useClass: PrismaIndicatorRepository,
    },
  ],
  exports: [INDICATOR_REPOSITORY_TOKEN],
})
export class IndicatorModule {}

