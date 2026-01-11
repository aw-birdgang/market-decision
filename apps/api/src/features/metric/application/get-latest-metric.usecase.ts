import { Injectable, Inject } from '@nestjs/common';
import { MetricRepository, Metric, Timeframe } from '@market-decision/core';
import { METRIC_REPOSITORY_TOKEN } from '../metric.tokens';

export interface GetLatestMetricQuery {
  assetId: string;
  timeframe: Timeframe;
}

@Injectable()
export class GetLatestMetricUseCase {
  constructor(@Inject(METRIC_REPOSITORY_TOKEN) private metricRepository: MetricRepository) {}

  async execute(query: GetLatestMetricQuery): Promise<Metric | null> {
    if (!query.assetId || !query.timeframe) {
      throw new Error('Asset ID and Timeframe are required');
    }

    return this.metricRepository.findLatestByAssetId(query.assetId, query.timeframe);
  }
}

