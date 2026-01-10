import { Injectable, Inject } from '@nestjs/common';
import { AssetRepository, Asset } from '@market-decision/core';
import { ASSET_REPOSITORY_TOKEN } from '../asset.tokens';

@Injectable()
export class GetAssetUseCase {
  constructor(@Inject(ASSET_REPOSITORY_TOKEN) private assetRepository: AssetRepository) {}

  async execute(id: string): Promise<Asset | null> {
    return this.assetRepository.findById(id);
  }
}

