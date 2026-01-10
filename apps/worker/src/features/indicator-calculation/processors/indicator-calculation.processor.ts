import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import {
  CalculateIndicatorsUseCase,
  IndicatorCalculationJobData,
} from '../application/calculate-indicators.usecase';
import { logger } from '../../../shared/utils';
import { Timeframe, AssetType } from '@market-decision/core';

@Processor('indicator-calculation')
export class IndicatorCalculationProcessor extends WorkerHost {
  constructor(private calculateIndicatorsUseCase: CalculateIndicatorsUseCase) {
    super();
  }

  /**
   * 지표 계산 Job 처리
   */
  async process(job: Job<IndicatorCalculationJobData>): Promise<void> {
    logger.info(`Processing indicator calculation job for asset ${job.data.assetId}`, {
      jobId: job.id,
      assetId: job.data.assetId,
      timeframe: job.data.timeframe,
    });

    try {
      await this.calculateIndicatorsUseCase.calculateIndicators(
        job.data.assetId,
        job.data.assetType,
        job.data.timeframe,
        job.data.indicatorType,
      );
    } catch (error) {
      logger.error(`Failed to process indicator calculation job`, {
        jobId: job.id,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  /**
   * Crypto 지표 계산 스케줄 (매 5분)
   */
  @Cron('*/5 * * * *')
  async scheduleCryptoIndicatorCalculation(): Promise<void> {
    logger.info('Scheduling crypto indicator calculation');
    // 실제 구현 시 AssetRepository를 통해 Crypto 자산 목록을 조회하고
    // 각 자산의 각 타임프레임에 대해 Job 추가
    // 예시: await this.scheduleForAssetType(AssetType.CRYPTO, [Timeframe.M15, Timeframe.H1, Timeframe.H4]);
  }

  /**
   * Stock 지표 계산 스케줄 (매 15분)
   */
  @Cron('*/15 * * * *')
  async scheduleStockIndicatorCalculation(): Promise<void> {
    logger.info('Scheduling stock indicator calculation');
    // 실제 구현 시 AssetRepository를 통해 Stock 자산 목록을 조회하고
    // 각 자산의 각 타임프레임에 대해 Job 추가
    // 예시: await this.scheduleForAssetType(AssetType.STOCK, [Timeframe.D1, Timeframe.W1]);
  }
}

