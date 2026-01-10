import { Module } from '@nestjs/common';
import { WatchlistController } from './presentation/watchlist.controller';
import { AddToWatchlistUseCase } from './application/add-to-watchlist.usecase';
import { RemoveFromWatchlistUseCase } from './application/remove-from-watchlist.usecase';
import { GetWatchlistUseCase } from './application/get-watchlist.usecase';
import { PrismaWatchlistRepository } from './infrastructure/repositories/prisma-watchlist.repository';
import { WatchlistRepository } from '@market-decision/core';
import { AssetModule } from '../asset/asset.module';
import { WATCHLIST_REPOSITORY_TOKEN } from './watchlist.tokens';

@Module({
  imports: [AssetModule],
  controllers: [WatchlistController],
  providers: [
    AddToWatchlistUseCase,
    RemoveFromWatchlistUseCase,
    GetWatchlistUseCase,
    {
      provide: WATCHLIST_REPOSITORY_TOKEN,
      useClass: PrismaWatchlistRepository,
    },
  ],
  exports: [WATCHLIST_REPOSITORY_TOKEN],
})
export class WatchlistModule {}

