import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { ScheduleModule } from '@nestjs/schedule';
import { SignalEvaluationProcessor } from './processors/signal-evaluation.processor';
import { EvaluateSignalsUseCase } from './application/evaluate-signals.usecase';
import { CalculateConsensusUseCase } from './application/calculate-consensus.usecase';
import {
  PrismaIndicatorRepository,
  PrismaSignalRepository,
  PrismaConsensusRepository,
  PrismaAssetRepository,
} from '@market-decision/data';
import {
  IndicatorRepository,
  SignalRepository,
  ConsensusRepository,
  AssetRepository,
} from '@market-decision/core';
import { RuleEngine, ConsensusScorer } from './domain/engines';
import { INDICATOR_REPOSITORY_TOKEN, SIGNAL_REPOSITORY_TOKEN, CONSENSUS_REPOSITORY_TOKEN, ASSET_REPOSITORY_TOKEN } from '../../infrastructure/repositories/repository.tokens';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    BullModule.registerQueue({
      name: 'signal-evaluation',
    }),
  ],
  providers: [
    SignalEvaluationProcessor,
    EvaluateSignalsUseCase,
    CalculateConsensusUseCase,
    {
      provide: ASSET_REPOSITORY_TOKEN,
      useClass: PrismaAssetRepository,
    },
    {
      provide: INDICATOR_REPOSITORY_TOKEN,
      useClass: PrismaIndicatorRepository,
    },
    {
      provide: SIGNAL_REPOSITORY_TOKEN,
      useClass: PrismaSignalRepository,
    },
    {
      provide: CONSENSUS_REPOSITORY_TOKEN,
      useClass: PrismaConsensusRepository,
    },
    // Engines
    RuleEngine,
    ConsensusScorer,
    {
      provide: 'RULE_ENGINE',
      useClass: RuleEngine,
    },
    {
      provide: 'CONSENSUS_SCORER',
      useClass: ConsensusScorer,
    },
  ],
  exports: [INDICATOR_REPOSITORY_TOKEN, SIGNAL_REPOSITORY_TOKEN, CONSENSUS_REPOSITORY_TOKEN],
})
export class SignalEvaluationModule {}
