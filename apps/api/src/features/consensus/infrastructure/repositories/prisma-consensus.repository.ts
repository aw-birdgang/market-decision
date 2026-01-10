import { Injectable } from '@nestjs/common';
import { Consensus, ConsensusRepository } from '@market-decision/core';
import { prisma } from '@market-decision/data';

@Injectable()
export class PrismaConsensusRepository implements ConsensusRepository {
  async findById(id: string): Promise<Consensus | null> {
    const result = await prisma.consensus.findUnique({
      where: { id },
    });

    if (!result) return null;

    return Consensus.create({
      id: result.id,
      assetId: result.assetId,
      score: result.score,
      indicators: result.indicators as Record<string, unknown>,
      timeframe: result.timeframe as any,
      calculatedAt: result.calculatedAt,
    });
  }

  async findByAssetId(assetId: string): Promise<Consensus[]> {
    const results = await prisma.consensus.findMany({
      where: { assetId },
      orderBy: { calculatedAt: 'desc' },
    });

    return results.map((result) =>
      Consensus.create({
        id: result.id,
        assetId: result.assetId,
        score: result.score,
        indicators: result.indicators as Record<string, unknown>,
        timeframe: result.timeframe as any,
        calculatedAt: result.calculatedAt,
      }),
    );
  }

  async findByAssetIdAndTimeframe(assetId: string, timeframe: any): Promise<Consensus[]> {
    const results = await prisma.consensus.findMany({
      where: {
        assetId,
        timeframe: timeframe as any,
      },
      orderBy: { calculatedAt: 'desc' },
    });

    return results.map((result) =>
      Consensus.create({
        id: result.id,
        assetId: result.assetId,
        score: result.score,
        indicators: result.indicators as Record<string, unknown>,
        timeframe: result.timeframe as any,
        calculatedAt: result.calculatedAt,
      }),
    );
  }

  async findLatestByAssetId(assetId: string, timeframe: any): Promise<Consensus | null> {
    const result = await prisma.consensus.findFirst({
      where: {
        assetId,
        timeframe: timeframe as any,
      },
      orderBy: { calculatedAt: 'desc' },
    });

    if (!result) return null;

    return Consensus.create({
      id: result.id,
      assetId: result.assetId,
      score: result.score,
      indicators: result.indicators as Record<string, unknown>,
      timeframe: result.timeframe as any,
      calculatedAt: result.calculatedAt,
    });
  }

  async create(consensus: Consensus): Promise<Consensus> {
    const result = await prisma.consensus.create({
      data: {
        id: consensus.id,
        assetId: consensus.assetId,
        score: consensus.score,
        indicators: JSON.parse(JSON.stringify(consensus.indicators)),
        timeframe: consensus.timeframe as any,
        calculatedAt: consensus.calculatedAt,
      },
    });

    return Consensus.create({
      id: result.id,
      assetId: result.assetId,
      score: result.score,
      indicators: result.indicators as Record<string, unknown>,
      timeframe: result.timeframe as any,
      calculatedAt: result.calculatedAt,
    });
  }

  async update(consensus: Consensus): Promise<Consensus> {
    const result = await prisma.consensus.update({
      where: { id: consensus.id },
      data: {
        score: consensus.score,
        indicators: JSON.parse(JSON.stringify(consensus.indicators)),
        calculatedAt: new Date(),
      },
    });

    return Consensus.create({
      id: result.id,
      assetId: result.assetId,
      score: result.score,
      indicators: result.indicators as Record<string, unknown>,
      timeframe: result.timeframe as any,
      calculatedAt: result.calculatedAt,
    });
  }

  async delete(id: string): Promise<void> {
    await prisma.consensus.delete({
      where: { id },
    });
  }
}

