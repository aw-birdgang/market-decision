import { Injectable, Inject } from '@nestjs/common';
import { WatchlistRepository, Watchlist } from '@market-decision/core';
import { WATCHLIST_REPOSITORY_TOKEN } from '../watchlist.tokens';

@Injectable()
export class GetWatchlistUseCase {
  constructor(@Inject(WATCHLIST_REPOSITORY_TOKEN) private watchlistRepository: WatchlistRepository) {}

  async execute(userId: string): Promise<Watchlist[]> {
    return this.watchlistRepository.findByUserId(userId);
  }
}

