// Indicator Repository Port (Interface)

import { Indicator } from '../indicator.entity';
import { IndicatorType, Timeframe } from '../../../types';

export interface IndicatorRepository {
  findById(id: string): Promise<Indicator | null>;
  findByAssetId(assetId: string): Promise<Indicator[]>;
  findByAssetIdAndType(assetId: string, type: IndicatorType): Promise<Indicator[]>;
  findByAssetIdAndTimeframe(assetId: string, timeframe: Timeframe): Promise<Indicator[]>;
  findByAssetIdTypeAndTimeframe(
    assetId: string,
    type: IndicatorType,
    timeframe: Timeframe,
  ): Promise<Indicator[]>;
  findLatestByAssetId(assetId: string, type: IndicatorType, timeframe: Timeframe): Promise<Indicator | null>;
  create(indicator: Indicator): Promise<Indicator>;
  createMany(indicators: Indicator[]): Promise<Indicator[]>;
  update(indicator: Indicator): Promise<Indicator>;
  delete(id: string): Promise<void>;
}

