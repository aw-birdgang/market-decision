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
    const results = await prisma.asset.findMany({
      where: { assetType },
    });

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
  }

  async findAll(): Promise<Asset[]> {
    const results = await prisma.asset.findMany();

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

