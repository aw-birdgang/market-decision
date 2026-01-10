import { IndicatorType, Timeframe } from '@market-decision/core';

export class IndicatorDTO {
  id: string;
  assetId: string;
  metricId: string | null;
  type: IndicatorType;
  value: number;
  timeframe: Timeframe;
  calculatedAt: Date;

  static fromDomain(indicator: any): IndicatorDTO {
    return {
      id: indicator.id,
      assetId: indicator.assetId,
      metricId: indicator.metricId,
      type: indicator.type,
      value: indicator.value,
      timeframe: indicator.timeframe,
      calculatedAt: indicator.calculatedAt,
    };
  }
}

