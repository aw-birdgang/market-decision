import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Injectable, Inject } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import {
  CalculateIndicatorsUseCase,
  IndicatorCalculationJobData,
} from '../application/calculate-indicators.usecase';
import { logger } from '../../../shared/utils';
import { Timeframe, AssetType, AssetRepository } from '@market-decision/core';
import { ASSET_REPOSITORY_TOKEN } from '../../../infrastructure/repositories/repository.tokens';

@Processor('indicator-calculation')
export class IndicatorCalculationProcessor extends WorkerHost {
  constructor(
    private calculateIndicatorsUseCase: CalculateIndicatorsUseCase,
    @Inject(ASSET_REPOSITORY_TOKEN) private assetRepository: AssetRepository,
    @InjectQueue('indicator-calculation') private indicatorQueue: Queue,
  ) {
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
   * Crypto 지표 계산 스케줄 (매 15분)
   * 장기투자/스윙 트레이딩 목적이므로 데이터 수집 후 적절한 간격으로 계산
   */
  @Cron('*/15 * * * *')
  async scheduleCryptoIndicatorCalculation(): Promise<void> {
    logger.info('Scheduling crypto indicator calculation');
    
    try {
      const cryptoAssets = await this.assetRepository.findByAssetType(AssetType.CRYPTO);
      const timeframes = [Timeframe.M15, Timeframe.H1, Timeframe.H4];
      
      logger.info(`Found ${cryptoAssets.length} crypto assets to process`);
      
      for (const asset of cryptoAssets) {
        for (const timeframe of timeframes) {
          await this.indicatorQueue.add('calculate-indicators', {
            assetId: asset.id,
            assetType: AssetType.CRYPTO,
            timeframe,
          } as IndicatorCalculationJobData);
          
          logger.debug(`Added indicator calculation job for ${asset.symbol} (${timeframe})`);
        }
      }
      
      logger.info(`Scheduled ${cryptoAssets.length * timeframes.length} crypto indicator calculation jobs`);
    } catch (error) {
      logger.error('Failed to schedule crypto indicator calculation', {
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }

  /**
   * Stock 지표 계산 스케줄 (매 30분)
   * 장기투자/스윙 트레이딩 목적이므로 데이터 수집 후 적절한 간격으로 계산
   */
  @Cron('*/30 * * * *')
  async scheduleStockIndicatorCalculation(): Promise<void> {
    logger.info('Scheduling stock indicator calculation');
    
    try {
      const stockAssets = await this.assetRepository.findByAssetType(AssetType.STOCK);
      const timeframes = [Timeframe.D1, Timeframe.W1];
      
      logger.info(`Found ${stockAssets.length} stock assets to process`);
      
      for (const asset of stockAssets) {
        for (const timeframe of timeframes) {
          await this.indicatorQueue.add('calculate-indicators', {
            assetId: asset.id,
            assetType: AssetType.STOCK,
            timeframe,
          } as IndicatorCalculationJobData);
          
          logger.debug(`Added indicator calculation job for ${asset.symbol} (${timeframe})`);
        }
      }
      
      logger.info(`Scheduled ${stockAssets.length * timeframes.length} stock indicator calculation jobs`);
    } catch (error) {
      logger.error('Failed to schedule stock indicator calculation', {
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }
}

