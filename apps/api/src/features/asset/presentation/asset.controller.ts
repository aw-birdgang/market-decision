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
    const query: ListAssetsQuery = assetType ? { assetType } : {};
    const assets = await this.listAssetsUseCase.execute(query);
    return assets.map((asset) => AssetDTO.fromDomain(asset));
  }

  @Get(':id')
  @CacheTTL(300) // 5분 캐싱
  @CacheKeyPrefix('assets:detail')
  async getAsset(@Param('id') id: string): Promise<AssetDTO | null> {
    const asset = await this.getAssetUseCase.execute(id);
    return asset ? AssetDTO.fromDomain(asset) : null;
  }
}

