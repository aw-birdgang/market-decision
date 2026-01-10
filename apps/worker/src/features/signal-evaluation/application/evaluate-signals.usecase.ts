// Evaluate Signals Use Case
// Application layer - orchestrates domain logic and infrastructure

import { Injectable, Inject } from '@nestjs/common';
import {
  IndicatorRepository,
  SignalRepository,
  Signal,
  SignalEvaluator,
  Timeframe,
  AssetType,
} from '@market-decision/core';
import { v4 as uuidv4 } from 'uuid';
import { INDICATOR_REPOSITORY_TOKEN, SIGNAL_REPOSITORY_TOKEN } from '@infrastructure/repositories/repository.tokens';

export interface SignalEvaluationJobData {
  assetId: string;
  assetType: AssetType;
  timeframe: Timeframe;
}

@Injectable()
export class EvaluateSignalsUseCase {
  constructor(
    @Inject(INDICATOR_REPOSITORY_TOKEN) private indicatorRepository: IndicatorRepository,
    @Inject(SIGNAL_REPOSITORY_TOKEN) private signalRepository: SignalRepository,
    @Inject('RULE_ENGINE') private ruleEngine: SignalEvaluator,
  ) {}

  async evaluateSignals(
    assetId: string,
    assetType: AssetType,
    timeframe: Timeframe,
  ): Promise<Signal | null> {
    // 관련 지표 조회
    const indicators = await this.indicatorRepository.findByAssetIdAndTimeframe(
      assetId,
      timeframe,
    );

    if (indicators.length === 0) {
      return null;
    }

    // 시그널 평가
    const evaluationResult = await this.ruleEngine.evaluate(indicators, timeframe);

    if (!evaluationResult) {
      return null;
    }

    // Signal 엔티티 생성 및 저장
    const signal = Signal.create({
      id: uuidv4(),
      assetId,
      type: evaluationResult.type,
      level: evaluationResult.level,
      message: evaluationResult.message,
      indicators: evaluationResult.indicators,
    });

    await this.signalRepository.create(signal);

    return signal;
  }
}
