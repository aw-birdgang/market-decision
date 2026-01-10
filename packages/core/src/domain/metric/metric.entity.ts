// Metric domain entity

import { Timeframe } from '../../types';

export class Metric {
  constructor(
    public readonly id: string,
    public readonly assetId: string,
    public readonly price: number,
    public readonly volume: number | null,
    public readonly timestamp: Date,
    public readonly timeframe: Timeframe,
    public readonly rawData: Record<string, unknown> | null,
  ) {}

  static create(params: {
    id: string;
    assetId: string;
    price: number;
    volume?: number | null;
    timestamp: Date;
    timeframe: Timeframe;
    rawData?: Record<string, unknown> | null;
  }): Metric {
    return new Metric(
      params.id,
      params.assetId,
      params.price,
      params.volume ?? null,
      params.timestamp,
      params.timeframe,
      params.rawData ?? null,
    );
  }
}

