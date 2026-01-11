import { Injectable } from '@nestjs/common';
import { Watchlist, WatchlistRepository } from '@market-decision/core';
import { prisma } from '@market-decision/data';

@Injectable()
export class PrismaWatchlistRepository implements WatchlistRepository {
  async findById(id: string): Promise<Watchlist | null> {
    if (!id) {
      console.warn('[PrismaWatchlistRepository] findById called with undefined or empty id');
      return null;
    }

    const result = await prisma.watchlist.findUnique({
      where: { id },
    });

    if (!result) return null;

    return Watchlist.create({
      id: result.id,
      userId: result.userId,
      assetId: result.assetId,
      createdAt: result.createdAt,
    });
  }

  async findByUserId(userId: string): Promise<Watchlist[]> {
    if (!userId) {
      console.warn('[PrismaWatchlistRepository] findByUserId called with undefined or empty userId');
      return [];
    }

    const results = await prisma.watchlist.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });

    return results.map((result) =>
      Watchlist.create({
        id: result.id,
        userId: result.userId,
        assetId: result.assetId,
        createdAt: result.createdAt,
      }),
    );
  }

  async findByUserIdAndAssetId(userId: string, assetId: string): Promise<Watchlist | null> {
    if (!userId || !assetId) {
      console.warn('[PrismaWatchlistRepository] findByUserIdAndAssetId called with undefined or empty parameters');
      return null;
    }

    const result = await prisma.watchlist.findUnique({
      where: {
        userId_assetId: {
          userId,
          assetId,
        },
      },
    });

    if (!result) return null;

    return Watchlist.create({
      id: result.id,
      userId: result.userId,
      assetId: result.assetId,
      createdAt: result.createdAt,
    });
  }

  async create(watchlist: Watchlist): Promise<Watchlist> {
    const result = await prisma.watchlist.create({
      data: {
        id: watchlist.id,
        userId: watchlist.userId,
        assetId: watchlist.assetId,
        createdAt: watchlist.createdAt,
      },
    });

    return Watchlist.create({
      id: result.id,
      userId: result.userId,
      assetId: result.assetId,
      createdAt: result.createdAt,
    });
  }

  async delete(id: string): Promise<void> {
    if (!id) {
      throw new Error('Watchlist ID is required for deletion');
    }

    await prisma.watchlist.delete({
      where: { id },
    });
  }

  async deleteByUserIdAndAssetId(userId: string, assetId: string): Promise<void> {
    if (!userId || !assetId) {
      throw new Error('User ID and Asset ID are required for deletion');
    }

    await prisma.watchlist.delete({
      where: {
        userId_assetId: {
          userId,
          assetId,
        },
      },
    });
  }
}

