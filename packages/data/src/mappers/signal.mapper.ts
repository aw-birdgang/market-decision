// Signal mapper

import { Signal, SignalType, SignalLevel } from '@market-decision/core';

export function toDomainSignal(prismaSignal: {
  id: string;
  assetId: string;
  type: string;
  level: string;
  message: string;
  indicators: unknown;
  timestamp: Date;
}): Signal {
  return Signal.create({
    id: prismaSignal.id,
    assetId: prismaSignal.assetId,
    type: prismaSignal.type as SignalType,
    level: prismaSignal.level as SignalLevel,
    message: prismaSignal.message,
    indicators: prismaSignal.indicators as Record<string, unknown>,
    timestamp: prismaSignal.timestamp,
  });
}

