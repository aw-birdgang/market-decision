// Indicator calculator port (interface)
// Domain layer - defines the contract for indicator calculators

import {
  IndicatorCalculationResult,
  IndicatorType,
  Timeframe,
  Metric,
} from '@market-decision/core';

export interface IndicatorCalculatorPort {
  readonly indicatorType: IndicatorType;
  calculate(
    metrics: Metric[],
    timeframe: Timeframe,
    options?: Record<string, unknown>,
  ): Promise<IndicatorCalculationResult | null>;
  calculateBatch?(
    metrics: Metric[],
    timeframe: Timeframe,
    options?: Record<string, unknown>,
  ): Promise<IndicatorCalculationResult[]>;
}

