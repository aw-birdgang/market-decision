import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { GetIndicatorsUseCase, GetIndicatorsQuery } from '../application/get-indicators.usecase';
import { IndicatorDTO } from './indicator.dto';
import { IndicatorType, Timeframe } from '@market-decision/core';

@ApiTags('indicators')
@Controller('indicators')
export class IndicatorController {
  constructor(private getIndicatorsUseCase: GetIndicatorsUseCase) {}

  @Get()
  async getIndicators(
    @Query('assetId') assetId: string,
    @Query('indicatorType') indicatorType?: IndicatorType,
    @Query('timeframe') timeframe?: Timeframe,
  ): Promise<IndicatorDTO[]> {
    const query: GetIndicatorsQuery = {
      assetId,
      indicatorType,
      timeframe,
    };
    const indicators = await this.getIndicatorsUseCase.execute(query);
    return indicators.map((indicator) => IndicatorDTO.fromDomain(indicator));
  }
}

