// Asset mapper

import { Asset, AssetType } from '@market-decision/core';

export function toDomainAsset(prismaAsset: {
  id: string;
  symbol: string;
  name: string;
  assetType: string;
  exchange: string | null;
  createdAt: Date;
  updatedAt: Date;
}): Asset {
  return Asset.create({
    id: prismaAsset.id,
    symbol: prismaAsset.symbol,
    name: prismaAsset.name,
    assetType: prismaAsset.assetType as AssetType,
    exchange: prismaAsset.exchange,
    createdAt: prismaAsset.createdAt,
    updatedAt: prismaAsset.updatedAt,
  });
}

