import { Injectable, Inject } from '@nestjs/common';
import { WatchlistRepository } from '@market-decision/core';
import { WATCHLIST_REPOSITORY_TOKEN } from '../watchlist.tokens';

export interface RemoveFromWatchlistCommand {
  userId: string;
  assetId: string;
}

@Injectable()
export class RemoveFromWatchlistUseCase {
  constructor(@Inject(WATCHLIST_REPOSITORY_TOKEN) private watchlistRepository: WatchlistRepository) {}

  async execute(command: RemoveFromWatchlistCommand): Promise<void> {
    if (!command.userId) {
      throw new Error('User ID is required');
    }
    if (!command.assetId) {
      throw new Error('Asset ID is required');
    }

    await this.watchlistRepository.deleteByUserIdAndAssetId(command.userId, command.assetId);
  }
}

