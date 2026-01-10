// Metric Repository Port (Interface)

import { Metric } from '../metric.entity';
import { Timeframe } from '../../../types';

export interface MetricRepository {
  findById(id: string): Promise<Metric | null>;
  findByAssetId(assetId: string): Promise<Metric[]>;
  findByAssetIdAndTimeframe(assetId: string, timeframe: Timeframe): Promise<Metric[]>;
  findByAssetIdAndTimeRange(
    assetId: string,
    timeframe: Timeframe,
    startDate: Date,
    endDate: Date,
  ): Promise<Metric[]>;
  findLatestByAssetId(assetId: string, timeframe: Timeframe): Promise<Metric | null>;
  create(metric: Metric): Promise<Metric>;
  createMany(metrics: Metric[]): Promise<Metric[]>;
  update(metric: Metric): Promise<Metric>;
  delete(id: string): Promise<void>;
}
