import { Injectable, Inject } from '@nestjs/common';
import { IndicatorRepository, Indicator, IndicatorType, Timeframe } from '@market-decision/core';
import { INDICATOR_REPOSITORY_TOKEN } from '../indicator.tokens';

export interface GetIndicatorsQuery {
  assetId: string;
  indicatorType?: IndicatorType;
  timeframe?: Timeframe;
}

@Injectable()
export class GetIndicatorsUseCase {
  constructor(@Inject(INDICATOR_REPOSITORY_TOKEN) private indicatorRepository: IndicatorRepository) {}

  async execute(query: GetIndicatorsQuery): Promise<Indicator[]> {
    if (!query.assetId) {
      throw new Error('Asset ID is required');
    }

    if (query.indicatorType && query.timeframe) {
      return this.indicatorRepository.findByAssetIdTypeAndTimeframe(
        query.assetId,
        query.indicatorType,
        query.timeframe,
      );
    } else if (query.indicatorType) {
      return this.indicatorRepository.findByAssetIdAndType(query.assetId, query.indicatorType);
    } else if (query.timeframe) {
      return this.indicatorRepository.findByAssetIdAndTimeframe(query.assetId, query.timeframe);
    } else {
      return this.indicatorRepository.findByAssetId(query.assetId);
    }
  }
}

