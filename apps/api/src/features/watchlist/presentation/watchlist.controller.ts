import { Controller, Get, Post, Delete, Param, Body, Inject } from '@nestjs/common';
import { ApiTags, ApiBody, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { AddToWatchlistUseCase, AddToWatchlistCommand } from '../application/add-to-watchlist.usecase';
import { RemoveFromWatchlistUseCase, RemoveFromWatchlistCommand } from '../application/remove-from-watchlist.usecase';
import { GetWatchlistUseCase } from '../application/get-watchlist.usecase';
import { WatchlistDTO, WatchlistWithAssetDTO, AddToWatchlistDTO } from './watchlist.dto';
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
  @ApiOperation({ summary: '사용자의 관심 자산 목록 조회', description: '특정 사용자의 관심 자산 목록을 조회합니다. 자산 정보도 함께 반환됩니다.' })
  @ApiParam({ name: 'userId', description: '사용자 ID', example: '123e4567-e89b-12d3-a456-426614174000' })
  @ApiResponse({ status: 200, description: '관심 자산 목록', type: [WatchlistWithAssetDTO] })
  @ApiResponse({ status: 400, description: '잘못된 요청 (userId 필수)' })
  async getWatchlist(@Param('userId') userId: string): Promise<WatchlistWithAssetDTO[]> {
    if (!userId) {
      throw new Error('User ID is required');
    }

    const watchlists = await this.getWatchlistUseCase.execute(userId);
    
    // Asset 정보 포함하여 반환
    const watchlistsWithAssets = await Promise.all(
      watchlists.map(async (watchlist) => {
        if (!watchlist.assetId) {
          console.warn(`[WatchlistController] Watchlist ${watchlist.id} has no assetId`);
          return null;
        }
        const asset = await this.assetRepository.findById(watchlist.assetId);
        if (!asset) {
          console.warn(`[WatchlistController] Asset not found: ${watchlist.assetId}`);
          return null;
        }
        return WatchlistWithAssetDTO.fromDomain(watchlist, asset);
      }),
    );

    // null 값 제거
    return watchlistsWithAssets.filter((item): item is WatchlistWithAssetDTO => item !== null);
  }

  @Post()
  @ApiOperation({ summary: '관심 자산 추가' })
  @ApiBody({ type: AddToWatchlistDTO, description: '관심 자산 추가 요청' })
  @ApiResponse({ status: 201, description: '관심 자산 추가 성공', type: WatchlistDTO })
  @ApiResponse({ status: 400, description: '잘못된 요청 (필수 파라미터 누락 또는 잘못된 형식)' })
  async addToWatchlist(@Body() dto: AddToWatchlistDTO): Promise<WatchlistDTO> {
    const command: AddToWatchlistCommand = {
      userId: dto.userId,
      assetId: dto.assetId,
    };
    const watchlist = await this.addToWatchlistUseCase.execute(command);
    return WatchlistDTO.fromDomain(watchlist);
  }

  @Delete(':userId/:assetId')
  @ApiOperation({ summary: '관심 자산 제거', description: '사용자의 관심 자산 목록에서 자산을 제거합니다.' })
  @ApiParam({ name: 'userId', description: '사용자 ID', example: '123e4567-e89b-12d3-a456-426614174000' })
  @ApiParam({ name: 'assetId', description: '자산 ID', example: '123e4567-e89b-12d3-a456-426614174001' })
  @ApiResponse({ status: 200, description: '관심 자산 제거 성공' })
  @ApiResponse({ status: 404, description: '관심 자산을 찾을 수 없음' })
  async removeFromWatchlist(
    @Param('userId') userId: string,
    @Param('assetId') assetId: string,
  ): Promise<void> {
    await this.removeFromWatchlistUseCase.execute({ userId, assetId });
  }
}

