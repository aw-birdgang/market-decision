import { Injectable, Inject } from '@nestjs/common';
import { MetricRepository, Metric, Timeframe } from '@market-decision/core';
import { METRIC_REPOSITORY_TOKEN } from '../metric.tokens';

export interface GetMetricsQuery {
  assetId: string;
  timeframe?: Timeframe;
  startDate?: Date;
  endDate?: Date;
}

@Injectable()
export class GetMetricsUseCase {
  constructor(@Inject(METRIC_REPOSITORY_TOKEN) private metricRepository: MetricRepository) {}

  async execute(query: GetMetricsQuery): Promise<Metric[]> {
    if (!query.assetId) {
      throw new Error('Asset ID is required');
    }

    if (query.startDate && query.endDate && query.timeframe) {
      return this.metricRepository.findByAssetIdAndTimeRange(
        query.assetId,
        query.timeframe,
        query.startDate,
        query.endDate,
      );
    } else if (query.timeframe) {
      return this.metricRepository.findByAssetIdAndTimeframe(query.assetId, query.timeframe);
    } else {
      return this.metricRepository.findByAssetId(query.assetId);
    }
  }
}

