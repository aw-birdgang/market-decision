export class WatchlistDTO {
  id: string;
  userId: string;
  assetId: string;
  createdAt: Date;

  static fromDomain(watchlist: any): WatchlistDTO {
    return {
      id: watchlist.id,
      userId: watchlist.userId,
      assetId: watchlist.assetId,
      createdAt: watchlist.createdAt,
    };
  }
}

export class WatchlistWithAssetDTO {
  id: string;
  userId: string;
  assetId: string;
  createdAt: Date;
  asset: {
    id: string;
    symbol: string;
    name: string;
    assetType: string;
  };

  static fromDomain(watchlist: any, asset: any): WatchlistWithAssetDTO {
    return {
      id: watchlist.id,
      userId: watchlist.userId,
      assetId: watchlist.assetId,
      createdAt: watchlist.createdAt,
      asset: {
        id: asset.id,
        symbol: asset.symbol,
        name: asset.name,
        assetType: asset.assetType,
      },
    };
  }
}

