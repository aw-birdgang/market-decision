import { Injectable, Inject } from '@nestjs/common';
import { WatchlistRepository, Watchlist, AssetRepository } from '@market-decision/core';
import { v4 as uuidv4 } from 'uuid';
import { WATCHLIST_REPOSITORY_TOKEN } from '../watchlist.tokens';
import { ASSET_REPOSITORY_TOKEN } from '../../asset/asset.tokens';

export interface AddToWatchlistCommand {
  userId: string;
  assetId: string;
}

@Injectable()
export class AddToWatchlistUseCase {
  constructor(
    @Inject(WATCHLIST_REPOSITORY_TOKEN) private watchlistRepository: WatchlistRepository,
    @Inject(ASSET_REPOSITORY_TOKEN) private assetRepository: AssetRepository,
  ) {}

  async execute(command: AddToWatchlistCommand): Promise<Watchlist> {
    // 입력 검증
    if (!command.assetId) {
      throw new Error('Asset ID is required');
    }
    if (!command.userId) {
      throw new Error('User ID is required');
    }

    // Asset 존재 확인
    const asset = await this.assetRepository.findById(command.assetId);
    if (!asset) {
      throw new Error(`Asset not found: ${command.assetId}`);
    }

    // 이미 Watchlist에 있는지 확인
    const existing = await this.watchlistRepository.findByUserIdAndAssetId(
      command.userId,
      command.assetId,
    );

    if (existing) {
      return existing;
    }

    // Watchlist 생성
    const watchlist = Watchlist.create({
      id: uuidv4(),
      userId: command.userId,
      assetId: command.assetId,
    });

    return this.watchlistRepository.create(watchlist);
  }
}

