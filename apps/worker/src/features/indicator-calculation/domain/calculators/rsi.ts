// RSI (Relative Strength Index) indicator

import {
  IndicatorCalculator,
  IndicatorCalculationResult,
  IndicatorType,
  Timeframe,
  Metric,
} from '@market-decision/core';

export class RsiCalculator implements IndicatorCalculator {
  readonly indicatorType = IndicatorType.RSI;
  private readonly defaultPeriod = 14;

  async calculate(
    metrics: Metric[],
    timeframe: Timeframe,
    options?: Record<string, unknown>,
  ): Promise<IndicatorCalculationResult | null> {
    if (metrics.length < 2) {
      return null;
    }

    const period = (options?.period as number) || this.defaultPeriod;
    if (metrics.length < period + 1) {
      return null;
    }

    // 최신 데이터부터 period+1개만 사용
    const recentMetrics = metrics.slice(-(period + 1));
    const rsi = this.calculateRSI(recentMetrics, period);

    if (rsi === null) {
      return null;
    }

    const latestMetric = recentMetrics[recentMetrics.length - 1];
    return {
      type: IndicatorType.RSI,
      value: rsi,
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

    // 각 시점마다 RSI 계산
    for (let i = period; i < metrics.length; i++) {
      const windowMetrics = metrics.slice(i - period, i + 1);
      const rsi = this.calculateRSI(windowMetrics, period);

      if (rsi !== null) {
        results.push({
          type: IndicatorType.RSI,
          value: rsi,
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

  private calculateRSI(metrics: Metric[], period: number): number | null {
    if (metrics.length < period + 1) {
      return null;
    }

    const gains: number[] = [];
    const losses: number[] = [];

    // 가격 변화 계산
    for (let i = 1; i < metrics.length; i++) {
      const change = metrics[i].price - metrics[i - 1].price;
      if (change > 0) {
        gains.push(change);
        losses.push(0);
      } else {
        gains.push(0);
        losses.push(Math.abs(change));
      }
    }

    // 최근 period개만 사용
    const recentGains = gains.slice(-period);
    const recentLosses = losses.slice(-period);

    const avgGain = recentGains.reduce((sum, val) => sum + val, 0) / period;
    const avgLoss = recentLosses.reduce((sum, val) => sum + val, 0) / period;

    if (avgLoss === 0) {
      return 100; // 모든 변화가 상승인 경우
    }

    const rs = avgGain / avgLoss;
    const rsi = 100 - 100 / (1 + rs);

    return Math.round(rsi * 100) / 100; // 소수점 2자리
  }
}
