// Signal Evaluator Port (Interface)

import { SignalType, SignalLevel, IndicatorType, Timeframe, IndicatorDirection } from '../../../types';
import { Indicator } from '../../indicator/indicator.entity';

export interface SignalEvaluationResult {
  type: SignalType;
  level: SignalLevel;
  message: string;
  indicators: Record<string, unknown>;
  confidence: number; // 0-100
}

export interface SignalEvaluator {
  /**
   * 지표 기반 시그널 평가
   * @param indicators 지표 배열
   * @param timeframe 타임프레임
   */
  evaluate(
    indicators: Indicator[],
    timeframe: Timeframe,
  ): Promise<SignalEvaluationResult | null>;
}

