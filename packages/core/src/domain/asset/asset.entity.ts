// Asset domain entity

import { AssetType } from '../../types';

export class Asset {
  constructor(
    public readonly id: string,
    public readonly symbol: string,
    public readonly name: string,
    public readonly assetType: AssetType,
    public readonly exchange: string | null,
    public readonly createdAt: Date,
    public readonly updatedAt: Date,
  ) {}

  static create(params: {
    id: string;
    symbol: string;
    name: string;
    assetType: AssetType;
    exchange?: string | null;
    createdAt?: Date;
    updatedAt?: Date;
  }): Asset {
    return new Asset(
      params.id,
      params.symbol,
      params.name,
      params.assetType,
      params.exchange ?? null,
      params.createdAt ?? new Date(),
      params.updatedAt ?? new Date(),
    );
  }

  isCrypto(): boolean {
    return this.assetType === AssetType.CRYPTO;
  }

  isStock(): boolean {
    return this.assetType === AssetType.STOCK;
  }
}

