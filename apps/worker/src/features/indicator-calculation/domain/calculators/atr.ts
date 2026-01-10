// ATR (Average True Range) indicator

import {
  IndicatorCalculator,
  IndicatorCalculationResult,
  IndicatorType,
  Timeframe,
  Metric,
} from '@market-decision/core';

export class AtrCalculator implements IndicatorCalculator {
  readonly indicatorType = IndicatorType.ATR;
  private readonly defaultPeriod = 14;

  async calculate(
    metrics: Metric[],
    timeframe: Timeframe,
    options?: Record<string, unknown>,
  ): Promise<IndicatorCalculationResult | null> {
    const period = (options?.period as number) || this.defaultPeriod;

    // ATR 계산을 위해서는 High, Low, Close 가격이 필요
    // 현재 Metric에는 price만 있으므로, price를 Close로 가정하고 High/Low는 추정
    // 실제 구현 시 Metric에 high, low 필드 추가 필요
    if (metrics.length < period + 1) {
      return null;
    }

    const atr = this.calculateATR(metrics, period);

    if (atr === null) {
      return null;
    }

    const latestMetric = metrics[metrics.length - 1];
    return {
      type: IndicatorType.ATR,
      value: atr,
      timestamp: latestMetric.timestamp,
      metadata: {
        period,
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

    if (metrics.length < period + 1) {
      return [];
    }

    const results: IndicatorCalculationResult[] = [];

    // 각 시점마다 ATR 계산
    for (let i = period + 1; i <= metrics.length; i++) {
      const windowMetrics = metrics.slice(0, i);
      const atr = this.calculateATR(windowMetrics, period);

      if (atr !== null) {
        results.push({
          type: IndicatorType.ATR,
          value: atr,
          timestamp: windowMetrics[windowMetrics.length - 1].timestamp,
          metadata: {
            period,
            timeframe,
          },
        });
      }
    }

    return results;
  }

  private calculateATR(metrics: Metric[], period: number): number | null {
    if (metrics.length < period + 1) {
      return null;
    }

    const trueRanges: number[] = [];

    // True Range 계산
    // TR = max(High - Low, |High - Previous Close|, |Low - Previous Close|)
    // 현재는 price만 있으므로 단순화: TR = |Current Price - Previous Price|
    for (let i = 1; i < metrics.length; i++) {
      const tr = Math.abs(metrics[i].price - metrics[i - 1].price);
      trueRanges.push(tr);
    }

    if (trueRanges.length < period) {
      return null;
    }

    // 최근 period개의 True Range 평균
    const recentTR = trueRanges.slice(-period);
    const atr = recentTR.reduce((sum, tr) => sum + tr, 0) / period;

    return Math.round(atr * 100) / 100;
  }
}

