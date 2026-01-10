import { Injectable, Inject } from '@nestjs/common';
import { ConsensusRepository, Consensus, Timeframe } from '@market-decision/core';
import { CONSENSUS_REPOSITORY_TOKEN } from '../consensus.tokens';

export interface GetConsensusQuery {
  assetId: string;
  timeframe?: Timeframe;
}

@Injectable()
export class GetConsensusUseCase {
  constructor(@Inject(CONSENSUS_REPOSITORY_TOKEN) private consensusRepository: ConsensusRepository) {}

  async execute(query: GetConsensusQuery): Promise<Consensus | null> {
    if (query.timeframe) {
      return this.consensusRepository.findLatestByAssetId(query.assetId, query.timeframe);
    } else {
      // 가장 최근 타임프레임의 Consensus 반환
      const consensusList = await this.consensusRepository.findByAssetId(query.assetId);
      return consensusList.length > 0 ? consensusList[0] : null;
    }
  }
}

