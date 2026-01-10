import { Module } from '@nestjs/common';
import { ConsensusController } from './presentation/consensus.controller';
import { GetConsensusUseCase } from './application/get-consensus.usecase';
import { PrismaConsensusRepository } from './infrastructure/repositories/prisma-consensus.repository';
import { ConsensusRepository } from '@market-decision/core';
import { CONSENSUS_REPOSITORY_TOKEN } from './consensus.tokens';

@Module({
  controllers: [ConsensusController],
  providers: [
    GetConsensusUseCase,
    {
      provide: CONSENSUS_REPOSITORY_TOKEN,
      useClass: PrismaConsensusRepository,
    },
  ],
  exports: [CONSENSUS_REPOSITORY_TOKEN],
})
export class ConsensusModule {}

