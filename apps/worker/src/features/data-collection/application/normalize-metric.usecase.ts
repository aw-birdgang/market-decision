// Normalize Metric Use Case
// Application layer - orchestrates domain logic and infrastructure

import { Injectable, Inject } from '@nestjs/common';
import { MetricRepository, Metric, Timeframe, AssetType, RawPriceData } from '@market-decision/core';
import { v4 as uuidv4 } from 'uuid';
import { METRIC_REPOSITORY_TOKEN } from '@infrastructure/repositories/repository.tokens';

@Injectable()
export class NormalizeMetricUseCase {
  constructor(@Inject(METRIC_REPOSITORY_TOKEN) private metricRepository: MetricRepository) {}

  /**
   * 원본 가격 데이터를 Metric 엔티티로 변환
   */
  async normalizePriceData(
    assetId: string,
    priceData: RawPriceData,
    assetType: AssetType,
  ): Promise<Metric[]> {
    const metrics: Metric[] = [];
    const timeframes = this.getTimeframesForAssetType(assetType);

    for (const timeframe of timeframes) {
      const metric = Metric.create({
        id: uuidv4(),
        assetId,
        price: priceData.price,
        volume: priceData.volume ?? null,
        timestamp: priceData.timestamp,
        timeframe,
        rawData: {
          exchange: priceData.exchange,
          symbol: priceData.symbol,
        },
      });

      metrics.push(metric);
    }

    // 배치로 저장
    if (metrics.length > 0) {
      await this.metricRepository.createMany(metrics);
    }

    return metrics;
  }

  /**
   * 자산 타입에 따른 타임프레임 반환
   */
  private getTimeframesForAssetType(assetType: AssetType): Timeframe[] {
    if (assetType === AssetType.CRYPTO) {
      return [Timeframe.M15, Timeframe.H1, Timeframe.H4];
    } else {
      return [Timeframe.D1, Timeframe.W1];
    }
  }

  /**
   * 펀딩비 데이터를 Metric의 rawData에 저장
   */
  async normalizeFundingRate(
    assetId: string,
    symbol: string,
    fundingRate: number,
    timestamp: Date,
  ): Promise<void> {
    // 펀딩비는 Indicator로 저장되므로 여기서는 로깅만
    // 실제 구현은 Indicator 계산 Job에서 처리
  }

  /**
   * 미체결약정 데이터를 Metric의 rawData에 저장
   */
  async normalizeOpenInterest(
    assetId: string,
    symbol: string,
    openInterest: number,
    timestamp: Date,
  ): Promise<void> {
    // 미체결약정은 Indicator로 저장되므로 여기서는 로깅만
    // 실제 구현은 Indicator 계산 Job에서 처리
  }
}
