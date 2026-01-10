import { Injectable, Inject } from '@nestjs/common';
import { SignalRepository, Signal, SignalLevel } from '@market-decision/core';
import { SIGNAL_REPOSITORY_TOKEN } from '../signal.tokens';

export interface GetSignalsQuery {
  assetId: string;
  level?: SignalLevel;
  startDate?: Date;
  endDate?: Date;
}

@Injectable()
export class GetSignalsUseCase {
  constructor(@Inject(SIGNAL_REPOSITORY_TOKEN) private signalRepository: SignalRepository) {}

  async execute(query: GetSignalsQuery): Promise<Signal[]> {
    if (query.level) {
      return this.signalRepository.findByAssetIdAndLevel(query.assetId, query.level);
    } else if (query.startDate && query.endDate) {
      return this.signalRepository.findByAssetIdAndTimeRange(
        query.assetId,
        query.startDate,
        query.endDate,
      );
    } else {
      return this.signalRepository.findByAssetId(query.assetId);
    }
  }
}

