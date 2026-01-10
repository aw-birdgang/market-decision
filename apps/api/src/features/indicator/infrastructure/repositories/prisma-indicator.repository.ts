import { Injectable } from '@nestjs/common';
import { Indicator, IndicatorRepository } from '@market-decision/core';
import { prisma } from '@market-decision/data';

@Injectable()
export class PrismaIndicatorRepository implements IndicatorRepository {
  async findById(id: string): Promise<Indicator | null> {
    const result = await prisma.indicator.findUnique({
      where: { id },
    });

    if (!result) return null;

    return Indicator.create({
      id: result.id,
      assetId: result.assetId,
      metricId: result.metricId,
      type: result.type as any,
      value: result.value,
      timeframe: result.timeframe as any,
      calculatedAt: result.calculatedAt,
    });
  }

  async findByAssetId(assetId: string): Promise<Indicator[]> {
    const results = await prisma.indicator.findMany({
      where: { assetId },
      orderBy: { calculatedAt: 'desc' },
    });

    return results.map((result) =>
      Indicator.create({
        id: result.id,
        assetId: result.assetId,
        metricId: result.metricId,
        type: result.type as any,
        value: result.value,
        timeframe: result.timeframe as any,
        calculatedAt: result.calculatedAt,
      }),
    );
  }

  async findByAssetIdAndType(assetId: string, type: any): Promise<Indicator[]> {
    const results = await prisma.indicator.findMany({
      where: {
        assetId,
        type: type as any,
      },
      orderBy: { calculatedAt: 'desc' },
    });

    return results.map((result) =>
      Indicator.create({
        id: result.id,
        assetId: result.assetId,
        metricId: result.metricId,
        type: result.type as any,
        value: result.value,
        timeframe: result.timeframe as any,
        calculatedAt: result.calculatedAt,
      }),
    );
  }

  async findByAssetIdAndTimeframe(assetId: string, timeframe: any): Promise<Indicator[]> {
    const results = await prisma.indicator.findMany({
      where: {
        assetId,
        timeframe: timeframe as any,
      },
      orderBy: { calculatedAt: 'desc' },
    });

    return results.map((result) =>
      Indicator.create({
        id: result.id,
        assetId: result.assetId,
        metricId: result.metricId,
        type: result.type as any,
        value: result.value,
        timeframe: result.timeframe as any,
        calculatedAt: result.calculatedAt,
      }),
    );
  }

  async findByAssetIdTypeAndTimeframe(
    assetId: string,
    type: any,
    timeframe: any,
  ): Promise<Indicator[]> {
    const results = await prisma.indicator.findMany({
      where: {
        assetId,
        type: type as any,
        timeframe: timeframe as any,
      },
      orderBy: { calculatedAt: 'desc' },
    });

    return results.map((result) =>
      Indicator.create({
        id: result.id,
        assetId: result.assetId,
        metricId: result.metricId,
        type: result.type as any,
        value: result.value,
        timeframe: result.timeframe as any,
        calculatedAt: result.calculatedAt,
      }),
    );
  }

  async findLatestByAssetId(assetId: string, type: any, timeframe: any): Promise<Indicator | null> {
    const result = await prisma.indicator.findFirst({
      where: {
        assetId,
        type: type as any,
        timeframe: timeframe as any,
      },
      orderBy: { calculatedAt: 'desc' },
    });

    if (!result) return null;

    return Indicator.create({
      id: result.id,
      assetId: result.assetId,
      metricId: result.metricId,
      type: result.type as any,
      value: result.value,
      timeframe: result.timeframe as any,
      calculatedAt: result.calculatedAt,
    });
  }

  async create(indicator: Indicator): Promise<Indicator> {
    const result = await prisma.indicator.create({
      data: {
        id: indicator.id,
        assetId: indicator.assetId,
        metricId: indicator.metricId ?? undefined,
        type: indicator.type as any,
        value: indicator.value,
        timeframe: indicator.timeframe as any,
        calculatedAt: indicator.calculatedAt,
      },
    });

    return Indicator.create({
      id: result.id,
      assetId: result.assetId,
      metricId: result.metricId,
      type: result.type as any,
      value: result.value,
      timeframe: result.timeframe as any,
      calculatedAt: result.calculatedAt,
    });
  }

  async createMany(indicators: Indicator[]): Promise<Indicator[]> {
    const results = await prisma.indicator.createManyAndReturn({
      data: indicators.map((indicator) => ({
        id: indicator.id,
        assetId: indicator.assetId,
        metricId: indicator.metricId ?? undefined,
        type: indicator.type as any,
        value: indicator.value,
        timeframe: indicator.timeframe as any,
        calculatedAt: indicator.calculatedAt,
      })),
    });

    return results.map((result) =>
      Indicator.create({
        id: result.id,
        assetId: result.assetId,
        metricId: result.metricId,
        type: result.type as any,
        value: result.value,
        timeframe: result.timeframe as any,
        calculatedAt: result.calculatedAt,
      }),
    );
  }

  async update(indicator: Indicator): Promise<Indicator> {
    const result = await prisma.indicator.update({
      where: { id: indicator.id },
      data: {
        value: indicator.value,
        calculatedAt: new Date(),
      },
    });

    return Indicator.create({
      id: result.id,
      assetId: result.assetId,
      metricId: result.metricId,
      type: result.type as any,
      value: result.value,
      timeframe: result.timeframe as any,
      calculatedAt: result.calculatedAt,
    });
  }

  async delete(id: string): Promise<void> {
    await prisma.indicator.delete({
      where: { id },
    });
  }
}

