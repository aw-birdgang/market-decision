import { Injectable, Inject } from '@nestjs/common';
import { AssetRepository, Asset, AssetType } from '@market-decision/core';
import { ASSET_REPOSITORY_TOKEN } from '../asset.tokens';

export interface ListAssetsQuery {
  assetType?: AssetType;
}

@Injectable()
export class ListAssetsUseCase {
  constructor(@Inject(ASSET_REPOSITORY_TOKEN) private assetRepository: AssetRepository) {}

  async execute(query?: ListAssetsQuery): Promise<Asset[]> {
    if (query?.assetType) {
      return this.assetRepository.findByAssetType(query.assetType);
    }
    return this.assetRepository.findAll();
  }
}

