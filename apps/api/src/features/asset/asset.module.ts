import { Module } from '@nestjs/common';
import { AssetController } from './presentation/asset.controller';
import { GetAssetUseCase } from './application/get-asset.usecase';
import { ListAssetsUseCase } from './application/list-assets.usecase';
import { PrismaAssetRepository } from './infrastructure/repositories/prisma-asset.repository';
import { AssetRepository } from '@market-decision/core';
import { ASSET_REPOSITORY_TOKEN } from './asset.tokens';

@Module({
  controllers: [AssetController],
  providers: [
    GetAssetUseCase,
    ListAssetsUseCase,
    {
      provide: ASSET_REPOSITORY_TOKEN,
      useClass: PrismaAssetRepository,
    },
  ],
  exports: [ASSET_REPOSITORY_TOKEN],
})
export class AssetModule {}

