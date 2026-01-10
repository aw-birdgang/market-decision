// Calculate Consensus Use Case
// Application layer - orchestrates domain logic and infrastructure

import { Injectable, Inject } from '@nestjs/common';
import {
  IndicatorRepository,
  ConsensusRepository,
  Consensus,
  ConsensusCalculator,
  Timeframe,
  AssetType,
} from '@market-decision/core';
import { v4 as uuidv4 } from 'uuid';
import { INDICATOR_REPOSITORY_TOKEN, CONSENSUS_REPOSITORY_TOKEN } from '@infrastructure/repositories/repository.tokens';

export interface ConsensusCalculationJobData {
  assetId: string;
  assetType: AssetType;
  timeframe: Timeframe;
}

@Injectable()
export class CalculateConsensusUseCase {
  constructor(
    @Inject(INDICATOR_REPOSITORY_TOKEN) private indicatorRepository: IndicatorRepository,
    @Inject(CONSENSUS_REPOSITORY_TOKEN) private consensusRepository: ConsensusRepository,
    @Inject('CONSENSUS_SCORER') private consensusScorer: ConsensusCalculator,
  ) {}

  async calculateConsensus(
    assetId: string,
    assetType: AssetType,
    timeframe: Timeframe,
  ): Promise<Consensus> {
    // 관련 지표 조회
    const indicators = await this.indicatorRepository.findByAssetIdAndTimeframe(
      assetId,
      timeframe,
    );

    if (indicators.length === 0) {
      throw new Error(`No indicators found for asset ${assetId} with timeframe ${timeframe}`);
    }

    // 합의도 계산
    const consensusResult = await this.consensusScorer.calculate(indicators, timeframe);

    // Consensus 엔티티 생성 및 저장
    const consensus = Consensus.create({
      id: uuidv4(),
      assetId,
      score: consensusResult.score,
      indicators: consensusResult.indicators as Record<string, unknown>,
      timeframe,
    });

    await this.consensusRepository.create(consensus);

    return consensus;
  }
}
