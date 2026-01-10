// Consensus calculator port (interface)
// Domain layer - defines the contract for consensus calculation

import {
  ConsensusCalculationResult,
  Timeframe,
  Indicator,
} from '@market-decision/core';

export interface ConsensusCalculatorPort {
  calculate(
    indicators: Indicator[],
    timeframe: Timeframe,
  ): Promise<ConsensusCalculationResult>;
}

