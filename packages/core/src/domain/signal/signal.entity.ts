// Signal domain entity

import { SignalType, SignalLevel } from '../../types';

export class Signal {
  constructor(
    public readonly id: string,
    public readonly assetId: string,
    public readonly type: SignalType,
    public readonly level: SignalLevel,
    public readonly message: string,
    public readonly indicators: Record<string, unknown>,
    public readonly timestamp: Date,
  ) {}

  static create(params: {
    id: string;
    assetId: string;
    type: SignalType;
    level: SignalLevel;
    message: string;
    indicators: Record<string, unknown>;
    timestamp?: Date;
  }): Signal {
    return new Signal(
      params.id,
      params.assetId,
      params.type,
      params.level,
      params.message,
      params.indicators,
      params.timestamp ?? new Date(),
    );
  }
}

