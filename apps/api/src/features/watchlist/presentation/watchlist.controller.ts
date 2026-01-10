import { Controller, Get, Post, Delete, Param, Body, Inject } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AddToWatchlistUseCase, AddToWatchlistCommand } from '../application/add-to-watchlist.usecase';
import { RemoveFromWatchlistUseCase, RemoveFromWatchlistCommand } from '../application/remove-from-watchlist.usecase';
import { GetWatchlistUseCase } from '../application/get-watchlist.usecase';
import { WatchlistDTO, WatchlistWithAssetDTO } from './watchlist.dto';
import { WatchlistRepository, AssetRepository } from '@market-decision/core';
import { WATCHLIST_REPOSITORY_TOKEN } from '../watchlist.tokens';
import { ASSET_REPOSITORY_TOKEN } from '../../asset/asset.tokens';

@ApiTags('watchlists')
@Controller('watchlists')
export class WatchlistController {
  constructor(
    private addToWatchlistUseCase: AddToWatchlistUseCase,
    private removeFromWatchlistUseCase: RemoveFromWatchlistUseCase,
    private getWatchlistUseCase: GetWatchlistUseCase,
    @Inject(WATCHLIST_REPOSITORY_TOKEN) private watchlistRepository: WatchlistRepository,
    @Inject(ASSET_REPOSITORY_TOKEN) private assetRepository: AssetRepository,
  ) {}

  @Get(':userId')
  async getWatchlist(@Param('userId') userId: string): Promise<WatchlistWithAssetDTO[]> {
    const watchlists = await this.getWatchlistUseCase.execute(userId);
    
    // Asset 정보 포함하여 반환
    const watchlistsWithAssets = await Promise.all(
      watchlists.map(async (watchlist) => {
        const asset = await this.assetRepository.findById(watchlist.assetId);
        if (!asset) {
          throw new Error(`Asset not found: ${watchlist.assetId}`);
        }
        return WatchlistWithAssetDTO.fromDomain(watchlist, asset);
      }),
    );

    return watchlistsWithAssets;
  }

  @Post()
  async addToWatchlist(@Body() command: AddToWatchlistCommand): Promise<WatchlistDTO> {
    const watchlist = await this.addToWatchlistUseCase.execute(command);
    return WatchlistDTO.fromDomain(watchlist);
  }

  @Delete(':userId/:assetId')
  async removeFromWatchlist(
    @Param('userId') userId: string,
    @Param('assetId') assetId: string,
  ): Promise<void> {
    await this.removeFromWatchlistUseCase.execute({ userId, assetId });
  }
}

