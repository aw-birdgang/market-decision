import { Injectable } from '@nestjs/common';
import { Asset, AssetRepository } from '@market-decision/core';
import { prisma } from '../prisma';

@Injectable()
export class PrismaAssetRepository implements AssetRepository {
  async findById(id: string): Promise<Asset | null> {
    if (!id) {
      console.warn('[PrismaAssetRepository] findById called with undefined or empty id');
      return null;
    }

    const result = await prisma.asset.findUnique({
      where: { id },
    });

    if (!result) return null;

    return Asset.create({
      id: result.id,
      symbol: result.symbol,
      name: result.name,
      assetType: result.assetType as any,
      exchange: result.exchange,
      createdAt: result.createdAt,
      updatedAt: result.updatedAt,
    });
  }

  async findBySymbol(symbol: string): Promise<Asset | null> {
    if (!symbol) {
      console.warn('[PrismaAssetRepository] findBySymbol called with undefined or empty symbol');
      return null;
    }

    const result = await prisma.asset.findUnique({
      where: { symbol },
    });

    if (!result) return null;

    return Asset.create({
      id: result.id,
      symbol: result.symbol,
      name: result.name,
      assetType: result.assetType as any,
      exchange: result.exchange,
      createdAt: result.createdAt,
      updatedAt: result.updatedAt,
    });
  }

  async findByAssetType(assetType: any): Promise<Asset[]> {
    try {
      const results = await prisma.asset.findMany({
        where: { assetType },
        orderBy: { createdAt: 'asc' },
      });

      if (!results || results.length === 0) {
        console.warn(`[PrismaAssetRepository] No assets found for assetType: ${assetType}`);
        return [];
      }

      return results.map((result) =>
        Asset.create({
          id: result.id,
          symbol: result.symbol,
          name: result.name,
          assetType: result.assetType as any,
          exchange: result.exchange,
          createdAt: result.createdAt,
          updatedAt: result.updatedAt,
        }),
      );
    } catch (error) {
      console.error(`[PrismaAssetRepository] Error fetching assets by type ${assetType}:`, error);
      throw error;
    }
  }

  async findAll(): Promise<Asset[]> {
    try {
      const results = await prisma.asset.findMany({
        orderBy: { createdAt: 'asc' },
      });

      if (!results || results.length === 0) {
        console.warn('[PrismaAssetRepository] No assets found in database');
        return [];
      }

      return results.map((result) =>
        Asset.create({
          id: result.id,
          symbol: result.symbol,
          name: result.name,
          assetType: result.assetType as any,
          exchange: result.exchange,
          createdAt: result.createdAt,
          updatedAt: result.updatedAt,
        }),
      );
    } catch (error) {
      console.error('[PrismaAssetRepository] Error fetching all assets:', error);
      throw error;
    }
  }

  async create(asset: Asset): Promise<Asset> {
    const result = await prisma.asset.create({
      data: {
        id: asset.id,
        symbol: asset.symbol,
        name: asset.name,
        assetType: asset.assetType as any,
        exchange: asset.exchange ?? undefined,
        createdAt: asset.createdAt,
        updatedAt: asset.updatedAt,
      },
    });

    return Asset.create({
      id: result.id,
      symbol: result.symbol,
      name: result.name,
      assetType: result.assetType as any,
      exchange: result.exchange,
      createdAt: result.createdAt,
      updatedAt: result.updatedAt,
    });
  }

  async update(asset: Asset): Promise<Asset> {
    const result = await prisma.asset.update({
      where: { id: asset.id },
      data: {
        symbol: asset.symbol,
        name: asset.name,
        assetType: asset.assetType as any,
        exchange: asset.exchange ?? undefined,
        updatedAt: new Date(),
      },
    });

    return Asset.create({
      id: result.id,
      symbol: result.symbol,
      name: result.name,
      assetType: result.assetType as any,
      exchange: result.exchange,
      createdAt: result.createdAt,
      updatedAt: result.updatedAt,
    });
  }

  async delete(id: string): Promise<void> {
    if (!id) {
      throw new Error('Asset ID is required for deletion');
    }

    await prisma.asset.delete({
      where: { id },
    });
  }
}

