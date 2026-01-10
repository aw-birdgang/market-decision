// MA (Moving Average) indicators

import {
  IndicatorCalculator,
  IndicatorCalculationResult,
  IndicatorType,
  Timeframe,
  Metric,
} from '@market-decision/core';

export class MaCalculator implements IndicatorCalculator {
  readonly indicatorType = IndicatorType.MA;
  private readonly defaultPeriod = 20;

  async calculate(
    metrics: Metric[],
    timeframe: Timeframe,
    options?: Record<string, unknown>,
  ): Promise<IndicatorCalculationResult | null> {
    const period = (options?.period as number) || this.defaultPeriod;
    const maType = (options?.maType as string) || 'SMA'; // SMA, EMA, WMA

    if (metrics.length < period) {
      return null;
    }

    let maValue: number;
    const recentMetrics = metrics.slice(-period);

    switch (maType) {
      case 'EMA':
        maValue = this.calculateEMA(recentMetrics);
        break;
      case 'WMA':
        maValue = this.calculateWMA(recentMetrics);
        break;
      case 'SMA':
      default:
        maValue = this.calculateSMA(recentMetrics);
        break;
    }

    const latestMetric = metrics[metrics.length - 1];
    return {
      type: IndicatorType.MA,
      value: maValue,
      timestamp: latestMetric.timestamp,
      metadata: {
        period,
        maType,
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
    const maType = (options?.maType as string) || 'SMA';

    if (metrics.length < period) {
      return [];
    }

    const results: IndicatorCalculationResult[] = [];

    // 각 시점마다 MA 계산
    for (let i = period; i <= metrics.length; i++) {
      const windowMetrics = metrics.slice(i - period, i);
      let maValue: number;

      switch (maType) {
        case 'EMA':
          maValue = this.calculateEMA(windowMetrics);
          break;
        case 'WMA':
          maValue = this.calculateWMA(windowMetrics);
          break;
        case 'SMA':
        default:
          maValue = this.calculateSMA(windowMetrics);
          break;
      }

      results.push({
        type: IndicatorType.MA,
        value: maValue,
        timestamp: windowMetrics[windowMetrics.length - 1].timestamp,
        metadata: {
          period,
          maType,
          timeframe,
        },
      });
    }

    return results;
  }

  private calculateSMA(metrics: Metric[]): number {
    const sum = metrics.reduce((acc, metric) => acc + metric.price, 0);
    return Math.round((sum / metrics.length) * 100) / 100;
  }

  private calculateEMA(metrics: Metric[]): number {
    if (metrics.length === 0) {
      return 0;
    }

    const period = metrics.length;
    const multiplier = 2 / (period + 1);

    // 첫 EMA는 첫 가격으로 시작
    let ema = metrics[0].price;

    // 이후 EMA 계산
    for (let i = 1; i < metrics.length; i++) {
      ema = (metrics[i].price - ema) * multiplier + ema;
    }

    return Math.round(ema * 100) / 100;
  }

  private calculateWMA(metrics: Metric[]): number {
    if (metrics.length === 0) {
      return 0;
    }

    let weightedSum = 0;
    let weightSum = 0;

    for (let i = 0; i < metrics.length; i++) {
      const weight = metrics.length - i; // 최신 데이터에 더 높은 가중치
      weightedSum += metrics[i].price * weight;
      weightSum += weight;
    }

    return Math.round((weightedSum / weightSum) * 100) / 100;
  }
}
