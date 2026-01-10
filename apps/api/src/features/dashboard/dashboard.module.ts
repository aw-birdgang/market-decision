import { Module } from '@nestjs/common';
import { DashboardController } from './presentation/dashboard.controller';
import { GetDashboardUseCase } from './application/get-dashboard.usecase';
import { PrismaWatchlistRepository } from '../watchlist/infrastructure/repositories/prisma-watchlist.repository';
import { PrismaConsensusRepository } from '../consensus/infrastructure/repositories/prisma-consensus.repository';
import { PrismaSignalRepository } from '../signal/infrastructure/repositories/prisma-signal.repository';
import {
  WatchlistRepository,
  ConsensusRepository,
  SignalRepository,
  AssetRepository,
} from '@market-decision/core';
import { AssetModule } from '../asset/asset.module';
import { WATCHLIST_REPOSITORY_TOKEN } from '../watchlist/watchlist.tokens';
import { CONSENSUS_REPOSITORY_TOKEN } from '../consensus/consensus.tokens';
import { SIGNAL_REPOSITORY_TOKEN } from '../signal/signal.tokens';
import { ASSET_REPOSITORY_TOKEN } from '../asset/asset.tokens';

@Module({
  imports: [AssetModule],
  controllers: [DashboardController],
  providers: [
    GetDashboardUseCase,
    {
      provide: WATCHLIST_REPOSITORY_TOKEN,
      useClass: PrismaWatchlistRepository,
    },
    {
      provide: CONSENSUS_REPOSITORY_TOKEN,
      useClass: PrismaConsensusRepository,
    },
    {
      provide: SIGNAL_REPOSITORY_TOKEN,
      useClass: PrismaSignalRepository,
    },
  ],
})
export class DashboardModule {}

