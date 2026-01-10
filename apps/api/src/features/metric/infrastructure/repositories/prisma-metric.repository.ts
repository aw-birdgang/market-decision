import { Injectable } from '@nestjs/common';
import { Metric, MetricRepository } from '@market-decision/core';
import { prisma } from '@market-decision/data';

@Injectable()
export class PrismaMetricRepository implements MetricRepository {
  async findById(id: string): Promise<Metric | null> {
    const result = await prisma.metric.findUnique({
      where: { id },
    });

    if (!result) return null;

    return Metric.create({
      id: result.id,
      assetId: result.assetId,
      price: result.price,
      volume: result.volume,
      timestamp: result.timestamp,
      timeframe: result.timeframe as any,
      rawData: result.rawData as Record<string, unknown> | null,
    });
  }

  async findByAssetId(assetId: string): Promise<Metric[]> {
    const results = await prisma.metric.findMany({
      where: { assetId },
      orderBy: { timestamp: 'desc' },
    });

    return results.map((result) =>
      Metric.create({
        id: result.id,
        assetId: result.assetId,
        price: result.price,
        volume: result.volume,
        timestamp: result.timestamp,
        timeframe: result.timeframe as any,
        rawData: result.rawData as Record<string, unknown> | null,
      }),
    );
  }

  async findByAssetIdAndTimeframe(assetId: string, timeframe: any): Promise<Metric[]> {
    const results = await prisma.metric.findMany({
      where: {
        assetId,
        timeframe: timeframe as any,
      },
      orderBy: { timestamp: 'desc' },
    });

    return results.map((result) =>
      Metric.create({
        id: result.id,
        assetId: result.assetId,
        price: result.price,
        volume: result.volume,
        timestamp: result.timestamp,
        timeframe: result.timeframe as any,
        rawData: result.rawData as Record<string, unknown> | null,
      }),
    );
  }

  async findByAssetIdAndTimeRange(
    assetId: string,
    timeframe: any,
    startDate: Date,
    endDate: Date,
  ): Promise<Metric[]> {
    const results = await prisma.metric.findMany({
      where: {
        assetId,
        timeframe: timeframe as any,
        timestamp: {
          gte: startDate,
          lte: endDate,
        },
      },
      orderBy: { timestamp: 'asc' },
    });

    return results.map((result) =>
      Metric.create({
        id: result.id,
        assetId: result.assetId,
        price: result.price,
        volume: result.volume,
        timestamp: result.timestamp,
        timeframe: result.timeframe as any,
        rawData: result.rawData as Record<string, unknown> | null,
      }),
    );
  }

  async findLatestByAssetId(assetId: string, timeframe: any): Promise<Metric | null> {
    const result = await prisma.metric.findFirst({
      where: {
        assetId,
        timeframe: timeframe as any,
      },
      orderBy: { timestamp: 'desc' },
    });

    if (!result) return null;

    return Metric.create({
      id: result.id,
      assetId: result.assetId,
      price: result.price,
      volume: result.volume,
      timestamp: result.timestamp,
      timeframe: result.timeframe as any,
      rawData: result.rawData as Record<string, unknown> | null,
    });
  }

  async create(metric: Metric): Promise<Metric> {
    const result = await prisma.metric.create({
      data: {
        id: metric.id,
        assetId: metric.assetId,
        price: metric.price,
        volume: metric.volume ?? undefined,
        timestamp: metric.timestamp,
        timeframe: metric.timeframe as any,
        rawData: metric.rawData ? JSON.parse(JSON.stringify(metric.rawData)) : undefined,
      },
    });

    return Metric.create({
      id: result.id,
      assetId: result.assetId,
      price: result.price,
      volume: result.volume,
      timestamp: result.timestamp,
      timeframe: result.timeframe as any,
      rawData: result.rawData as Record<string, unknown> | null,
    });
  }

  async createMany(metrics: Metric[]): Promise<Metric[]> {
    const results = await prisma.metric.createManyAndReturn({
      data: metrics.map((metric) => ({
        id: metric.id,
        assetId: metric.assetId,
        price: metric.price,
        volume: metric.volume ?? undefined,
        timestamp: metric.timestamp,
        timeframe: metric.timeframe as any,
        rawData: metric.rawData ? JSON.parse(JSON.stringify(metric.rawData)) : undefined,
      })),
    });

    return results.map((result) =>
      Metric.create({
        id: result.id,
        assetId: result.assetId,
        price: result.price,
        volume: result.volume,
        timestamp: result.timestamp,
        timeframe: result.timeframe as any,
        rawData: result.rawData as Record<string, unknown> | null,
      }),
    );
  }

  async update(metric: Metric): Promise<Metric> {
    const result = await prisma.metric.update({
      where: { id: metric.id },
      data: {
        price: metric.price,
        volume: metric.volume ?? undefined,
        timestamp: metric.timestamp,
        rawData: metric.rawData ? JSON.parse(JSON.stringify(metric.rawData)) : undefined,
      },
    });

    return Metric.create({
      id: result.id,
      assetId: result.assetId,
      price: result.price,
      volume: result.volume,
      timestamp: result.timestamp,
      timeframe: result.timeframe as any,
      rawData: result.rawData as Record<string, unknown> | null,
    });
  }

  async delete(id: string): Promise<void> {
    await prisma.metric.delete({
      where: { id },
    });
  }
}

