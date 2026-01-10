// MACD (Moving Average Convergence Divergence) indicator

import {
  IndicatorCalculator,
  IndicatorCalculationResult,
  IndicatorType,
  Timeframe,
  Metric,
} from '@market-decision/core';

export class MacdCalculator implements IndicatorCalculator {
  readonly indicatorType = IndicatorType.MACD;
  private readonly defaultFastPeriod = 12;
  private readonly defaultSlowPeriod = 26;
  private readonly defaultSignalPeriod = 9;

  async calculate(
    metrics: Metric[],
    timeframe: Timeframe,
    options?: Record<string, unknown>,
  ): Promise<IndicatorCalculationResult | null> {
    const fastPeriod = (options?.fastPeriod as number) || this.defaultFastPeriod;
    const slowPeriod = (options?.slowPeriod as number) || this.defaultSlowPeriod;
    const signalPeriod = (options?.signalPeriod as number) || this.defaultSignalPeriod;

    const requiredLength = slowPeriod + signalPeriod;
    if (metrics.length < requiredLength) {
      return null;
    }

    const macd = this.calculateMACD(metrics, fastPeriod, slowPeriod, signalPeriod);

    if (macd === null) {
      return null;
    }

    const latestMetric = metrics[metrics.length - 1];
    return {
      type: IndicatorType.MACD,
      value: macd.macdLine,
      timestamp: latestMetric.timestamp,
      metadata: {
        fastPeriod,
        slowPeriod,
        signalPeriod,
        macdLine: macd.macdLine,
        signalLine: macd.signalLine,
        histogram: macd.histogram,
        timeframe,
      },
    };
  }

  async calculateBatch(
    metrics: Metric[],
    timeframe: Timeframe,
    options?: Record<string, unknown>,
  ): Promise<IndicatorCalculationResult[]> {
    const fastPeriod = (options?.fastPeriod as number) || this.defaultFastPeriod;
    const slowPeriod = (options?.slowPeriod as number) || this.defaultSlowPeriod;
    const signalPeriod = (options?.signalPeriod as number) || this.defaultSignalPeriod;

    const requiredLength = slowPeriod + signalPeriod;
    if (metrics.length < requiredLength) {
      return [];
    }

    const results: IndicatorCalculationResult[] = [];

    // 각 시점마다 MACD 계산
    for (let i = requiredLength; i <= metrics.length; i++) {
      const windowMetrics = metrics.slice(0, i);
      const macd = this.calculateMACD(windowMetrics, fastPeriod, slowPeriod, signalPeriod);

      if (macd !== null) {
        results.push({
          type: IndicatorType.MACD,
          value: macd.macdLine,
          timestamp: windowMetrics[windowMetrics.length - 1].timestamp,
          metadata: {
            fastPeriod,
            slowPeriod,
            signalPeriod,
            macdLine: macd.macdLine,
            signalLine: macd.signalLine,
            histogram: macd.histogram,
            timeframe,
          },
        });
      }
    }

    return results;
  }

  private calculateMACD(
    metrics: Metric[],
    fastPeriod: number,
    slowPeriod: number,
    signalPeriod: number,
  ): { macdLine: number; signalLine: number; histogram: number } | null {
    if (metrics.length < slowPeriod + signalPeriod) {
      return null;
    }

    // EMA 계산
    const fastEMA = this.calculateEMA(metrics, fastPeriod);
    const slowEMA = this.calculateEMA(metrics, slowPeriod);

    if (fastEMA.length === 0 || slowEMA.length === 0) {
      return null;
    }

    // MACD Line = Fast EMA - Slow EMA
    const macdLine: number[] = [];
    const minLength = Math.min(fastEMA.length, slowEMA.length);

    for (let i = 0; i < minLength; i++) {
      const fastIdx = fastEMA.length - minLength + i;
      const slowIdx = slowEMA.length - minLength + i;
      macdLine.push(fastEMA[fastIdx] - slowEMA[slowIdx]);
    }

    if (macdLine.length < signalPeriod) {
      return null;
    }

    // Signal Line = EMA of MACD Line
    const signalLine = this.calculateEMAFromValues(macdLine, signalPeriod);

    if (signalLine.length === 0) {
      return null;
    }

    const latestMacd = macdLine[macdLine.length - 1];
    const latestSignal = signalLine[signalLine.length - 1];
    const histogram = latestMacd - latestSignal;

    return {
      macdLine: Math.round(latestMacd * 100) / 100,
      signalLine: Math.round(latestSignal * 100) / 100,
      histogram: Math.round(histogram * 100) / 100,
    };
  }

  private calculateEMA(metrics: Metric[], period: number): number[] {
    if (metrics.length < period) {
      return [];
    }

    const ema: number[] = [];
    const multiplier = 2 / (period + 1);

    // 첫 EMA는 SMA로 시작
    let sum = 0;
    for (let i = 0; i < period; i++) {
      sum += metrics[i].price;
    }
    ema.push(sum / period);

    // 이후 EMA 계산
    for (let i = period; i < metrics.length; i++) {
      const currentEMA = (metrics[i].price - ema[ema.length - 1]) * multiplier + ema[ema.length - 1];
      ema.push(currentEMA);
    }

    return ema;
  }

  private calculateEMAFromValues(values: number[], period: number): number[] {
    if (values.length < period) {
      return [];
    }

    const ema: number[] = [];
    const multiplier = 2 / (period + 1);

    // 첫 EMA는 SMA로 시작
    let sum = 0;
    for (let i = 0; i < period; i++) {
      sum += values[i];
    }
    ema.push(sum / period);

    // 이후 EMA 계산
    for (let i = period; i < values.length; i++) {
      const currentEMA = (values[i] - ema[ema.length - 1]) * multiplier + ema[ema.length - 1];
      ema.push(currentEMA);
    }

    return ema;
  }
}
