import { Injectable, Inject } from '@nestjs/common';
import { IndicatorRepository, Indicator, IndicatorType, Timeframe } from '@market-decision/core';
import { INDICATOR_REPOSITORY_TOKEN } from '../indicator.tokens';

export interface GetLatestIndicatorQuery {
  assetId: string;
  indicatorType: IndicatorType;
  timeframe: Timeframe;
}

@Injectable()
export class GetLatestIndicatorUseCase {
  constructor(@Inject(INDICATOR_REPOSITORY_TOKEN) private indicatorRepository: IndicatorRepository) {}

  async execute(query: GetLatestIndicatorQuery): Promise<Indicator | null> {
    if (!query.assetId || !query.indicatorType || !query.timeframe) {
      throw new Error('Asset ID, Indicator Type, and Timeframe are required');
    }

    return this.indicatorRepository.findLatestByAssetId(
      query.assetId,
      query.indicatorType,
      query.timeframe,
    );
  }
}

