import { SignalType, SignalLevel } from '@market-decision/core';

export class SignalDTO {
  id: string;
  assetId: string;
  type: SignalType;
  level: SignalLevel;
  message: string;
  indicators: Record<string, unknown>;
  timestamp: Date;

  static fromDomain(signal: any): SignalDTO {
    return {
      id: signal.id,
      assetId: signal.assetId,
      type: signal.type,
      level: signal.level,
      message: signal.message,
      indicators: signal.indicators,
      timestamp: signal.timestamp,
    };
  }
}

