import { Injectable } from '@nestjs/common';
import { Indicator, IndicatorRepository } from '@market-decision/core';
import { prisma } from '../prisma';

@Injectable()
export class PrismaIndicatorRepository implements IndicatorRepository {
  async findById(id: string): Promise<Indicator | null> {
    if (!id) {
      console.warn('[PrismaIndicatorRepository] findById called with undefined or empty id');
      return null;
    }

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
    if (!assetId) {
      console.warn('[PrismaIndicatorRepository] findByAssetId called with undefined or empty assetId');
      return [];
    }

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
    if (!assetId || !type) {
      console.warn('[PrismaIndicatorRepository] findByAssetIdAndType called with undefined or empty parameters');
      return [];
    }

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
    if (!assetId || !timeframe) {
      console.warn('[PrismaIndicatorRepository] findByAssetIdAndTimeframe called with undefined or empty parameters');
      return [];
    }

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
    if (!assetId || !type || !timeframe) {
      console.warn('[PrismaIndicatorRepository] findByAssetIdTypeAndTimeframe called with undefined or empty parameters');
      return [];
    }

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
    if (!assetId || !type || !timeframe) {
      console.warn('[PrismaIndicatorRepository] findLatestByAssetId called with undefined or empty parameters');
      return null;
    }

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

