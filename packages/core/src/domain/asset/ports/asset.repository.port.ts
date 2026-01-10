// Asset Repository Port (Interface)

import { Asset } from '../asset.entity';
import { AssetType } from '../../../types';

export interface AssetRepository {
  findById(id: string): Promise<Asset | null>;
  findBySymbol(symbol: string): Promise<Asset | null>;
  findByAssetType(assetType: AssetType): Promise<Asset[]>;
  findAll(): Promise<Asset[]>;
  create(asset: Asset): Promise<Asset>;
  update(asset: Asset): Promise<Asset>;
  delete(id: string): Promise<void>;
}

