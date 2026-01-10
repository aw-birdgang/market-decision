// Signal evaluator port (interface)
// Domain layer - defines the contract for signal evaluation

import {
  SignalEvaluationResult,
  Timeframe,
  Indicator,
} from '@market-decision/core';

export interface SignalEvaluatorPort {
  evaluate(
    indicators: Indicator[],
    timeframe: Timeframe,
  ): Promise<SignalEvaluationResult | null>;
}

