import { Controller, Get, Param, Query, UseInterceptors } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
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
  @CacheTTL(300) // 5분 캐싱
  @CacheKeyPrefix('assets:detail')
  async getAsset(@Param('id') id: string): Promise<AssetDTO | null> {
    const asset = await this.getAssetUseCase.execute(id);
    return asset ? AssetDTO.fromDomain(asset) : null;
  }
}

