import { Timeframe } from '@market-decision/core';

export class ConsensusDTO {
  id: string;
  assetId: string;
  score: number;
  indicators: Record<string, unknown>;
  timeframe: Timeframe;
  calculatedAt: Date;

  static fromDomain(consensus: any): ConsensusDTO {
    return {
      id: consensus.id,
      assetId: consensus.assetId,
      score: consensus.score,
      indicators: consensus.indicators,
      timeframe: consensus.timeframe,
      calculatedAt: consensus.calculatedAt,
    };
  }
}

