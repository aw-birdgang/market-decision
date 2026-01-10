// Indicator domain entity

import { IndicatorType, Timeframe } from '../../types';

export class Indicator {
  constructor(
    public readonly id: string,
    public readonly assetId: string,
    public readonly metricId: string | null,
    public readonly type: IndicatorType,
    public readonly value: number,
    public readonly timeframe: Timeframe,
    public readonly calculatedAt: Date,
  ) {}

  static create(params: {
    id: string;
    assetId: string;
    metricId?: string | null;
    type: IndicatorType;
    value: number;
    timeframe: Timeframe;
    calculatedAt?: Date;
  }): Indicator {
    return new Indicator(
      params.id,
      params.assetId,
      params.metricId ?? null,
      params.type,
      params.value,
      params.timeframe,
      params.calculatedAt ?? new Date(),
    );
  }
}

