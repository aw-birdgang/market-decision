import { Injectable, Inject } from '@nestjs/common';
import { SignalRepository, Signal } from '@market-decision/core';
import { SIGNAL_REPOSITORY_TOKEN } from '../signal.tokens';

export interface GetSignalTimelineQuery {
  assetId: string;
  limit?: number;
}

@Injectable()
export class GetSignalTimelineUseCase {
  constructor(@Inject(SIGNAL_REPOSITORY_TOKEN) private signalRepository: SignalRepository) {}

  async execute(query: GetSignalTimelineQuery): Promise<Signal[]> {
    const signals = await this.signalRepository.findByAssetId(query.assetId);
    
    // 최신순 정렬 및 limit 적용
    const sortedSignals = signals
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, query.limit || 50);

    return sortedSignals;
  }
}

