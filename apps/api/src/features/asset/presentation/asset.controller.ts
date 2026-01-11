import { Controller, Get, Param, Query, UseInterceptors } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery } from '@nestjs/swagger';
import { GetAssetUseCase } from '../application/get-asset.usecase';
import { ListAssetsUseCase, ListAssetsQuery } from '../application/list-assets.usecase';
import { AssetDTO } from './asset.dto';
import { AssetType } from '@market-decision/core';
import { CacheInterceptor } from '../../../common/interceptors/cache.interceptor';
import { CacheTTL, CacheKeyPrefix } from '../../../common/decorators/cache.decorator';

@ApiTags('assets')
@Controller('assets')
@UseInterceptors(CacheInterceptor)
export class AssetController {
  constructor(
    private getAssetUseCase: GetAssetUseCase,
    private listAssetsUseCase: ListAssetsUseCase,
  ) {}

  @Get()
  @ApiOperation({ summary: '자산 목록 조회', description: '자산 목록을 조회합니다. Crypto 또는 Stock으로 필터링 가능합니다.' })
  @ApiQuery({ name: 'assetType', description: '자산 타입', required: false, enum: AssetType, example: 'CRYPTO' })
  @ApiResponse({ status: 200, description: '자산 목록', type: [AssetDTO] })
  @CacheTTL(300) // 5분 캐싱
  @CacheKeyPrefix('assets:list')
  async listAssets(@Query('assetType') assetType?: AssetType): Promise<AssetDTO[]> {
    console.log(`[AssetController] listAssets called with assetType: ${assetType || 'none'}`);
    const query: ListAssetsQuery = assetType ? { assetType } : {};
    const assets = await this.listAssetsUseCase.execute(query);
    console.log(`[AssetController] Received ${assets.length} assets from use case`);
    const dtos = assets.map((asset) => AssetDTO.fromDomain(asset));
    console.log(`[AssetController] Converted to ${dtos.length} DTOs`);
    return dtos;
  }

  @Get(':id')
  @ApiOperation({ summary: '자산 상세 조회', description: '특정 자산의 상세 정보를 조회합니다.' })
  @ApiParam({ name: 'id', description: '자산 ID', example: '123e4567-e89b-12d3-a456-426614174000' })
  @ApiResponse({ status: 200, description: '자산 정보', type: AssetDTO })
  @ApiResponse({ status: 404, description: '자산을 찾을 수 없음' })
  @CacheTTL(300) // 5분 캐싱
  @CacheKeyPrefix('assets:detail')
  async getAsset(@Param('id') id: string): Promise<AssetDTO | null> {
    const asset = await this.getAssetUseCase.execute(id);
    return asset ? AssetDTO.fromDomain(asset) : null;
  }
}

