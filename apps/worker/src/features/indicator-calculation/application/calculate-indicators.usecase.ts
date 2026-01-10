// Calculate Indicators Use Case
// Application layer - orchestrates domain logic and infrastructure

import { Injectable, Inject } from '@nestjs/common';
import {
  MetricRepository,
  IndicatorRepository,
  Indicator,
  IndicatorType,
  Timeframe,
  AssetType,
} from '@market-decision/core';
import { IndicatorCalculator } from '@market-decision/core';
import { v4 as uuidv4 } from 'uuid';
import { METRIC_REPOSITORY_TOKEN, INDICATOR_REPOSITORY_TOKEN } from '@infrastructure/repositories/repository.tokens';

export interface IndicatorCalculationJobData {
  assetId: string;
  assetType: AssetType;
  timeframe: Timeframe;
  indicatorType?: IndicatorType;
}

@Injectable()
export class CalculateIndicatorsUseCase {
  private calculators: Map<IndicatorType, IndicatorCalculator>;

  constructor(
    @Inject(METRIC_REPOSITORY_TOKEN) private metricRepository: MetricRepository,
    @Inject(INDICATOR_REPOSITORY_TOKEN) private indicatorRepository: IndicatorRepository,
    @Inject('RSI_CALCULATOR') private rsiCalculator: IndicatorCalculator,
    @Inject('MACD_CALCULATOR') private macdCalculator: IndicatorCalculator,
    @Inject('MA_CALCULATOR') private maCalculator: IndicatorCalculator,
    @Inject('VOLUME_CALCULATOR') private volumeCalculator: IndicatorCalculator,
    @Inject('ATR_CALCULATOR') private atrCalculator: IndicatorCalculator,
  ) {
    this.calculators = new Map([
      [IndicatorType.RSI, rsiCalculator],
      [IndicatorType.MACD, macdCalculator],
      [IndicatorType.MA, maCalculator],
      [IndicatorType.VOLUME, volumeCalculator],
      [IndicatorType.ATR, atrCalculator],
    ]);
  }

  async calculateIndicators(
    assetId: string,
    assetType: AssetType,
    timeframe: Timeframe,
    indicatorType?: IndicatorType,
  ): Promise<void> {
    // Metric 데이터 조회
    const metrics = await this.metricRepository.findByAssetIdAndTimeframe(assetId, timeframe);

    if (metrics.length === 0) {
      throw new Error(`No metrics found for asset ${assetId} with timeframe ${timeframe}`);
    }

    // 시간순 정렬
    const sortedMetrics = metrics.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());

    // 계산할 지표 목록 결정
    const indicatorsToCalculate = indicatorType
      ? [indicatorType]
      : this.getIndicatorsForAssetType(assetType);

    // 각 지표 계산 및 저장
    for (const type of indicatorsToCalculate) {
      try {
        await this.calculateAndSaveIndicator(type, assetId, sortedMetrics, timeframe);
      } catch (error) {
        console.error(`Failed to calculate ${type} for asset ${assetId}`, error);
        // 에러가 발생해도 다른 지표 계산은 계속 진행
      }
    }
  }

  private async calculateAndSaveIndicator(
    indicatorType: IndicatorType,
    assetId: string,
    metrics: any[],
    timeframe: Timeframe,
  ): Promise<void> {
    const calculator = this.calculators.get(indicatorType);
    if (!calculator) {
        return; // 지원하지 않는 지표 타입
    }

    const options = this.getOptionsForIndicatorType(indicatorType);
    const result = await calculator.calculate(metrics, timeframe, options);

    if (!result) {
      return; // 계산 실패
    }

    // Indicator 엔티티 생성 및 저장
    const indicator = Indicator.create({
      id: uuidv4(),
      assetId,
      metricId: metrics[metrics.length - 1]?.id || null,
      type: indicatorType,
      value: result.value,
      timeframe,
      calculatedAt: result.timestamp,
    });

    await this.indicatorRepository.create(indicator);
  }

  private getOptionsForIndicatorType(indicatorType: IndicatorType): Record<string, unknown> {
    switch (indicatorType) {
      case IndicatorType.RSI:
        return { period: 14 };
      case IndicatorType.MACD:
        return { fastPeriod: 12, slowPeriod: 26, signalPeriod: 9 };
      case IndicatorType.MA:
        return { period: 20, maType: 'SMA' };
      case IndicatorType.VOLUME:
        return { period: 20 };
      case IndicatorType.ATR:
        return { period: 14 };
      default:
        return {};
    }
  }

  private getIndicatorsForAssetType(assetType: AssetType): IndicatorType[] {
    if (assetType === AssetType.CRYPTO) {
      return [
        IndicatorType.RSI,
        IndicatorType.MACD,
        IndicatorType.MA,
        IndicatorType.VOLUME,
      ];
    } else {
      return [
        IndicatorType.RSI,
        IndicatorType.MACD,
        IndicatorType.MA,
        IndicatorType.ATR,
      ];
    }
  }
}
