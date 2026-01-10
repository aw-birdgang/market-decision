// Indicator mapper

import { Indicator, IndicatorType, Timeframe } from '@market-decision/core';

export function toDomainIndicator(prismaIndicator: {
  id: string;
  assetId: string;
  metricId: string | null;
  type: string;
  value: number;
  timeframe: string;
  calculatedAt: Date;
}): Indicator {
  return Indicator.create({
    id: prismaIndicator.id,
    assetId: prismaIndicator.assetId,
    metricId: prismaIndicator.metricId,
    type: prismaIndicator.type as IndicatorType,
    value: prismaIndicator.value,
    timeframe: prismaIndicator.timeframe as Timeframe,
    calculatedAt: prismaIndicator.calculatedAt,
  });
}

