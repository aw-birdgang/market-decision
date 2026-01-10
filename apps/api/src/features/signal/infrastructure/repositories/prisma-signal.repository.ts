import { Injectable } from '@nestjs/common';
import { Signal, SignalRepository } from '@market-decision/core';
import { prisma } from '@market-decision/data';

@Injectable()
export class PrismaSignalRepository implements SignalRepository {
  async findById(id: string): Promise<Signal | null> {
    const result = await prisma.signal.findUnique({
      where: { id },
    });

    if (!result) return null;

    return Signal.create({
      id: result.id,
      assetId: result.assetId,
      type: result.type as any,
      level: result.level as any,
      message: result.message,
      indicators: result.indicators as Record<string, unknown>,
      timestamp: result.timestamp,
    });
  }

  async findByAssetId(assetId: string): Promise<Signal[]> {
    const results = await prisma.signal.findMany({
      where: { assetId },
      orderBy: { timestamp: 'desc' },
    });

    return results.map((result) =>
      Signal.create({
        id: result.id,
        assetId: result.assetId,
        type: result.type as any,
        level: result.level as any,
        message: result.message,
        indicators: result.indicators as Record<string, unknown>,
        timestamp: result.timestamp,
      }),
    );
  }

  async findByAssetIdAndLevel(assetId: string, level: any): Promise<Signal[]> {
    const results = await prisma.signal.findMany({
      where: {
        assetId,
        level: level as any,
      },
      orderBy: { timestamp: 'desc' },
    });

    return results.map((result) =>
      Signal.create({
        id: result.id,
        assetId: result.assetId,
        type: result.type as any,
        level: result.level as any,
        message: result.message,
        indicators: result.indicators as Record<string, unknown>,
        timestamp: result.timestamp,
      }),
    );
  }

  async findByAssetIdAndTimeRange(
    assetId: string,
    startDate: Date,
    endDate: Date,
  ): Promise<Signal[]> {
    const results = await prisma.signal.findMany({
      where: {
        assetId,
        timestamp: {
          gte: startDate,
          lte: endDate,
        },
      },
      orderBy: { timestamp: 'desc' },
    });

    return results.map((result) =>
      Signal.create({
        id: result.id,
        assetId: result.assetId,
        type: result.type as any,
        level: result.level as any,
        message: result.message,
        indicators: result.indicators as Record<string, unknown>,
        timestamp: result.timestamp,
      }),
    );
  }

  async findLatestByAssetId(assetId: string): Promise<Signal | null> {
    const result = await prisma.signal.findFirst({
      where: { assetId },
      orderBy: { timestamp: 'desc' },
    });

    if (!result) return null;

    return Signal.create({
      id: result.id,
      assetId: result.assetId,
      type: result.type as any,
      level: result.level as any,
      message: result.message,
      indicators: result.indicators as Record<string, unknown>,
      timestamp: result.timestamp,
    });
  }

  async create(signal: Signal): Promise<Signal> {
    const result = await prisma.signal.create({
      data: {
        id: signal.id,
        assetId: signal.assetId,
        type: signal.type as any,
        level: signal.level as any,
        message: signal.message,
        indicators: JSON.parse(JSON.stringify(signal.indicators)),
        timestamp: signal.timestamp,
      },
    });

    return Signal.create({
      id: result.id,
      assetId: result.assetId,
      type: result.type as any,
      level: result.level as any,
      message: result.message,
      indicators: result.indicators as Record<string, unknown>,
      timestamp: result.timestamp,
    });
  }

  async createMany(signals: Signal[]): Promise<Signal[]> {
    const results = await prisma.signal.createManyAndReturn({
      data: signals.map((signal) => ({
        id: signal.id,
        assetId: signal.assetId,
        type: signal.type as any,
        level: signal.level as any,
        message: signal.message,
        indicators: JSON.parse(JSON.stringify(signal.indicators)),
        timestamp: signal.timestamp,
      })),
    });

    return results.map((result) =>
      Signal.create({
        id: result.id,
        assetId: result.assetId,
        type: result.type as any,
        level: result.level as any,
        message: result.message,
        indicators: result.indicators as Record<string, unknown>,
        timestamp: result.timestamp,
      }),
    );
  }

  async update(signal: Signal): Promise<Signal> {
    const result = await prisma.signal.update({
      where: { id: signal.id },
      data: {
        type: signal.type as any,
        level: signal.level as any,
        message: signal.message,
        indicators: JSON.parse(JSON.stringify(signal.indicators)),
      },
    });

    return Signal.create({
      id: result.id,
      assetId: result.assetId,
      type: result.type as any,
      level: result.level as any,
      message: result.message,
      indicators: result.indicators as Record<string, unknown>,
      timestamp: result.timestamp,
    });
  }

  async delete(id: string): Promise<void> {
    await prisma.signal.delete({
      where: { id },
    });
  }
}

