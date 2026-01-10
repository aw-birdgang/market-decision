// Consensus mapper

import { Consensus, Timeframe } from '@market-decision/core';

export function toDomainConsensus(prismaConsensus: {
  id: string;
  assetId: string;
  score: number;
  indicators: unknown;
  timeframe: string;
  calculatedAt: Date;
}): Consensus {
  return Consensus.create({
    id: prismaConsensus.id,
    assetId: prismaConsensus.assetId,
    score: prismaConsensus.score,
    indicators: prismaConsensus.indicators as Record<string, unknown>,
    timeframe: prismaConsensus.timeframe as Timeframe,
    calculatedAt: prismaConsensus.calculatedAt,
  });
}

