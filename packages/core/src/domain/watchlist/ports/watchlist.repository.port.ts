// Watchlist Repository Port (Interface)

import { Watchlist } from '../watchlist.entity';

export interface WatchlistRepository {
  findById(id: string): Promise<Watchlist | null>;
  findByUserId(userId: string): Promise<Watchlist[]>;
  findByUserIdAndAssetId(userId: string, assetId: string): Promise<Watchlist | null>;
  create(watchlist: Watchlist): Promise<Watchlist>;
  delete(id: string): Promise<void>;
  deleteByUserIdAndAssetId(userId: string, assetId: string): Promise<void>;
}

