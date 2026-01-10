import { Injectable } from '@nestjs/common';
import { Asset, AssetRepository } from '@market-decision/core';
import { prisma } from '@market-decision/data';

@Injectable()
export class PrismaAssetRepository implements AssetRepository {
  async findById(id: string): Promise<Asset | null> {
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
      console.log('[PrismaAssetRepository] findAll() called');
      console.log('[PrismaAssetRepository] DATABASE_URL:', process.env.DATABASE_URL?.replace(/:[^:@]+@/, ':****@'));
      
      const results = await prisma.asset.findMany({
        orderBy: { createdAt: 'asc' },
      });

      console.log(`[PrismaAssetRepository] Query returned ${results?.length || 0} results`);
      
      if (!results || results.length === 0) {
        console.warn('[PrismaAssetRepository] No assets found in database');
        return [];
      }

      console.log('[PrismaAssetRepository] Sample result:', JSON.stringify(results[0], null, 2));

      const domainAssets = results.map((result, index) => {
        try {
          const asset = Asset.create({
            id: result.id,
            symbol: result.symbol,
            name: result.name,
            assetType: result.assetType as any,
            exchange: result.exchange,
            createdAt: result.createdAt,
            updatedAt: result.updatedAt,
          });
          if (index === 0) {
            console.log('[PrismaAssetRepository] First domain asset created:', {
              id: asset.id,
              symbol: asset.symbol,
              name: asset.name,
              assetType: asset.assetType,
            });
          }
          return asset;
        } catch (error) {
          console.error(`[PrismaAssetRepository] Error creating domain asset for ${result.symbol}:`, error);
          throw error;
        }
      });

      console.log(`[PrismaAssetRepository] Successfully converted ${domainAssets.length} assets to domain models`);
      return domainAssets;
    } catch (error) {
      console.error('[PrismaAssetRepository] Error fetching all assets:', error);
      console.error('[PrismaAssetRepository] Error stack:', error instanceof Error ? error.stack : 'No stack trace');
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
    await prisma.asset.delete({
      where: { id },
    });
  }
}

