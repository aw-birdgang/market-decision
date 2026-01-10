// Consensus Calculator Port (Interface)

import { Timeframe, IndicatorDirection } from '../../../types';
import { Indicator } from '../../indicator/indicator.entity';

export interface ConsensusCalculationResult {
  score: number; // 0-100
  indicators: Record<string, IndicatorDirection>;
  conflicts: string[]; // 충돌하는 지표 목록
}

export interface ConsensusCalculator {
  /**
   * 지표 기반 합의도 계산
   * @param indicators 지표 배열
   * @param timeframe 타임프레임
   */
  calculate(
    indicators: Indicator[],
    timeframe: Timeframe,
  ): Promise<ConsensusCalculationResult>;
}

