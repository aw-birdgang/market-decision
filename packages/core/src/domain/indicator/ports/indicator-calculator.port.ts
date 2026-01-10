// Indicator Calculator Port (Interface)

import { IndicatorType, Timeframe } from '../../../types';
import { Metric } from '../../metric/metric.entity';

export interface IndicatorCalculationResult {
  type: IndicatorType;
  value: number;
  timestamp: Date;
  metadata?: Record<string, unknown>;
}

export interface IndicatorCalculator {
  /**
   * 계산할 지표 타입
   */
  readonly indicatorType: IndicatorType;

  /**
   * 지표 계산
   * @param metrics 가격 데이터 배열 (시간순 정렬)
   * @param timeframe 타임프레임
   * @param options 계산 옵션 (예: RSI period, MA period 등)
   */
  calculate(
    metrics: Metric[],
    timeframe: Timeframe,
    options?: Record<string, unknown>,
  ): Promise<IndicatorCalculationResult | null>;

  /**
   * 배치 계산 (여러 시점의 지표를 한번에 계산)
   */
  calculateBatch(
    metrics: Metric[],
    timeframe: Timeframe,
    options?: Record<string, unknown>,
  ): Promise<IndicatorCalculationResult[]>;
}

