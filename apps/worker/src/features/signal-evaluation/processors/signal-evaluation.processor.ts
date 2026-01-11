import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Injectable, Inject } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import {
  EvaluateSignalsUseCase,
  SignalEvaluationJobData,
} from '../application/evaluate-signals.usecase';
import {
  CalculateConsensusUseCase,
  ConsensusCalculationJobData,
} from '../application/calculate-consensus.usecase';
import { logger } from '../../../shared/utils';
import { Timeframe, AssetType, AssetRepository } from '@market-decision/core';
import { ASSET_REPOSITORY_TOKEN } from '../../../infrastructure/repositories/repository.tokens';

@Processor('signal-evaluation')
export class SignalEvaluationProcessor extends WorkerHost {
  constructor(
    private evaluateSignalsUseCase: EvaluateSignalsUseCase,
    private calculateConsensusUseCase: CalculateConsensusUseCase,
    @Inject(ASSET_REPOSITORY_TOKEN) private assetRepository: AssetRepository,
    @InjectQueue('signal-evaluation') private signalQueue: Queue,
  ) {
    super();
  }

  /**
   * 기본 process 메서드 (WorkerHost 요구사항)
   */
  async process(job: Job<SignalEvaluationJobData | ConsensusCalculationJobData>): Promise<void> {
    // Job 이름으로 구분
    if (job.name === 'calculate-consensus') {
      await this.processConsensusCalculation(job as Job<ConsensusCalculationJobData>);
    } else if (job.name === 'evaluate-signals') {
      await this.processSignalEvaluation(job as Job<SignalEvaluationJobData>);
    } else {
      logger.warn(`Unknown job name: ${job.name}`);
    }
  }

  /**
   * 시그널 평가 Job 처리
   */
  async processSignalEvaluation(job: Job<SignalEvaluationJobData>): Promise<void> {
    logger.info(`Processing signal evaluation job for asset ${job.data.assetId}`, {
      jobId: job.id,
      assetId: job.data.assetId,
      timeframe: job.data.timeframe,
    });

    try {
      await this.evaluateSignalsUseCase.evaluateSignals(
        job.data.assetId,
        job.data.assetType,
        job.data.timeframe,
      );
    } catch (error) {
      logger.error(`Failed to process signal evaluation job`, {
        jobId: job.id,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  /**
   * 합의도 계산 Job 처리
   */
  async processConsensusCalculation(job: Job<ConsensusCalculationJobData>): Promise<void> {
    logger.info(`Processing consensus calculation job for asset ${job.data.assetId}`, {
      jobId: job.id,
      assetId: job.data.assetId,
      timeframe: job.data.timeframe,
    });

    try {
      await this.calculateConsensusUseCase.calculateConsensus(
        job.data.assetId,
        job.data.assetType,
        job.data.timeframe,
      );
    } catch (error) {
      logger.error(`Failed to process consensus calculation job`, {
        jobId: job.id,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  /**
   * 시그널 평가 스케줄 (매 20분)
   * 장기투자/스윙 트레이딩 목적이므로 지표 계산 후 적절한 간격으로 실행
   */
  @Cron('*/20 * * * *')
  async scheduleSignalEvaluation(): Promise<void> {
    logger.info('Scheduling signal evaluation');
    try {
      const cryptoAssets = await this.assetRepository.findByAssetType(AssetType.CRYPTO);
      const stockAssets = await this.assetRepository.findByAssetType(AssetType.STOCK);
      const allAssets = [...cryptoAssets, ...stockAssets];
      
      const cryptoTimeframes = [Timeframe.M15, Timeframe.H1, Timeframe.H4];
      const stockTimeframes = [Timeframe.D1, Timeframe.W1];
      
      logger.info(`Found ${allAssets.length} assets to process for signal evaluation`);
      
      for (const asset of allAssets) {
        const timeframes = asset.assetType === AssetType.CRYPTO ? cryptoTimeframes : stockTimeframes;
        
        for (const timeframe of timeframes) {
          await this.signalQueue.add('evaluate-signals', {
            assetId: asset.id,
            assetType: asset.assetType,
            timeframe,
          } as SignalEvaluationJobData);
          
          logger.debug(`Added signal evaluation job for ${asset.symbol} (${timeframe})`);
        }
      }
      
      logger.info(`Scheduled ${allAssets.length} signal evaluation jobs`);
    } catch (error) {
      logger.error('Failed to schedule signal evaluation', {
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }

  /**
   * 합의도 계산 스케줄 (매 20분)
   * 장기투자/스윙 트레이딩 목적이므로 지표 계산 후 적절한 간격으로 실행
   */
  @Cron('*/20 * * * *')
  async scheduleConsensusCalculation(): Promise<void> {
    logger.info('Scheduling consensus calculation');
    try {
      const cryptoAssets = await this.assetRepository.findByAssetType(AssetType.CRYPTO);
      const stockAssets = await this.assetRepository.findByAssetType(AssetType.STOCK);
      const allAssets = [...cryptoAssets, ...stockAssets];
      
      const cryptoTimeframes = [Timeframe.M15, Timeframe.H1, Timeframe.H4];
      const stockTimeframes = [Timeframe.D1, Timeframe.W1];
      
      logger.info(`Found ${allAssets.length} assets to process for consensus calculation`);
      
      for (const asset of allAssets) {
        const timeframes = asset.assetType === AssetType.CRYPTO ? cryptoTimeframes : stockTimeframes;
        
        for (const timeframe of timeframes) {
          await this.signalQueue.add('calculate-consensus', {
            assetId: asset.id,
            assetType: asset.assetType,
            timeframe,
          } as ConsensusCalculationJobData);
          
          logger.debug(`Added consensus calculation job for ${asset.symbol} (${timeframe})`);
        }
      }
      
      logger.info(`Scheduled ${allAssets.length} consensus calculation jobs`);
    } catch (error) {
      logger.error('Failed to schedule consensus calculation', {
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }
}

