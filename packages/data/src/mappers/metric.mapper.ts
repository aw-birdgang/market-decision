// Metric mapper

import { Metric, Timeframe } from '@market-decision/core';

export function toDomainMetric(prismaMetric: {
  id: string;
  assetId: string;
  price: number;
  volume: number | null;
  timestamp: Date;
  timeframe: string;
  rawData: unknown;
}): Metric {
  return Metric.create({
    id: prismaMetric.id,
    assetId: prismaMetric.assetId,
    price: prismaMetric.price,
    volume: prismaMetric.volume,
    timestamp: prismaMetric.timestamp,
    timeframe: prismaMetric.timeframe as Timeframe,
    rawData: prismaMetric.rawData as Record<string, unknown> | null,
  });
}

