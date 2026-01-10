// Watchlist mapper

import { Watchlist } from '@market-decision/core';

export function toDomainWatchlist(prismaWatchlist: {
  id: string;
  userId: string;
  assetId: string;
  createdAt: Date;
}): Watchlist {
  return Watchlist.create({
    id: prismaWatchlist.id,
    userId: prismaWatchlist.userId,
    assetId: prismaWatchlist.assetId,
    createdAt: prismaWatchlist.createdAt,
  });
}

