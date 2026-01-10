// Volume analysis indicator

import {
  IndicatorCalculator,
  IndicatorCalculationResult,
  IndicatorType,
  Timeframe,
  Metric,
} from '@market-decision/core';

export class VolumeCalculator implements IndicatorCalculator {
  readonly indicatorType = IndicatorType.VOLUME;
  private readonly defaultPeriod = 20;

  async calculate(
    metrics: Metric[],
    timeframe: Timeframe,
    options?: Record<string, unknown>,
  ): Promise<IndicatorCalculationResult | null> {
    const period = (options?.period as number) || this.defaultPeriod;

    if (metrics.length < period) {
      return null;
    }

    const recentMetrics = metrics.slice(-period);
    const volumeAnalysis = this.analyzeVolume(recentMetrics);

    const latestMetric = metrics[metrics.length - 1];
    return {
      type: IndicatorType.VOLUME,
      value: volumeAnalysis.volumeRatio,
      timestamp: latestMetric.timestamp,
      metadata: {
        period,
        averageVolume: volumeAnalysis.averageVolume,
        currentVolume: volumeAnalysis.currentVolume,
        volumeRatio: volumeAnalysis.volumeRatio,
        timeframe,
      },
    };
  }

  async calculateBatch(
    metrics: Metric[],
    timeframe: Timeframe,
    options?: Record<string, unknown>,
  ): Promise<IndicatorCalculationResult[]> {
    const period = (options?.period as number) || this.defaultPeriod;

    if (metrics.length < period) {
      return [];
    }

    const results: IndicatorCalculationResult[] = [];

    // 각 시점마다 Volume 분석
    for (let i = period; i <= metrics.length; i++) {
      const windowMetrics = metrics.slice(i - period, i);
      const volumeAnalysis = this.analyzeVolume(windowMetrics);

      results.push({
        type: IndicatorType.VOLUME,
        value: volumeAnalysis.volumeRatio,
        timestamp: windowMetrics[windowMetrics.length - 1].timestamp,
        metadata: {
          period,
          averageVolume: volumeAnalysis.averageVolume,
          currentVolume: volumeAnalysis.currentVolume,
          volumeRatio: volumeAnalysis.volumeRatio,
          timeframe,
        },
      });
    }

    return results;
  }

  private analyzeVolume(metrics: Metric[]): {
    averageVolume: number;
    currentVolume: number;
    volumeRatio: number;
  } {
    // Volume이 없는 경우 처리
    const volumes = metrics
      .map((m) => m.volume ?? 0)
      .filter((v) => v > 0);

    if (volumes.length === 0) {
      return {
        averageVolume: 0,
        currentVolume: 0,
        volumeRatio: 0,
      };
    }

    const averageVolume = volumes.reduce((sum, v) => sum + v, 0) / volumes.length;
    const currentVolume = volumes[volumes.length - 1] || 0;
    const volumeRatio = averageVolume > 0 ? currentVolume / averageVolume : 0;

    return {
      averageVolume: Math.round(averageVolume * 100) / 100,
      currentVolume: Math.round(currentVolume * 100) / 100,
      volumeRatio: Math.round(volumeRatio * 100) / 100,
    };
  }
}

