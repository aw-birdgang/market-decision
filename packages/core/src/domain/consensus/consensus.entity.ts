// Consensus domain entity

import { Timeframe } from '../../types';

export class Consensus {
  constructor(
    public readonly id: string,
    public readonly assetId: string,
    public readonly score: number,
    public readonly indicators: Record<string, unknown>,
    public readonly timeframe: Timeframe,
    public readonly calculatedAt: Date,
  ) {}

  static create(params: {
    id: string;
    assetId: string;
    score: number;
    indicators: Record<string, unknown>;
    timeframe: Timeframe;
    calculatedAt?: Date;
  }): Consensus {
    if (params.score < 0 || params.score > 100) {
      throw new Error('Consensus score must be between 0 and 100');
    }

    return new Consensus(
      params.id,
      params.assetId,
      params.score,
      params.indicators,
      params.timeframe,
      params.calculatedAt ?? new Date(),
    );
  }
}

