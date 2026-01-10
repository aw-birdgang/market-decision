import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import {
  EvaluateSignalsUseCase,
  SignalEvaluationJobData,
} from '../application/evaluate-signals.usecase';
import {
  CalculateConsensusUseCase,
  ConsensusCalculationJobData,
} from '../application/calculate-consensus.usecase';
import { logger } from '../../../shared/utils';
import { Timeframe, AssetType } from '@market-decision/core';

@Processor('signal-evaluation')
export class SignalEvaluationProcessor extends WorkerHost {
  constructor(
    private evaluateSignalsUseCase: EvaluateSignalsUseCase,
    private calculateConsensusUseCase: CalculateConsensusUseCase,
  ) {
    super();
  }

  /**
   * 기본 process 메서드 (WorkerHost 요구사항)
   */
  async process(job: Job<SignalEvaluationJobData | ConsensusCalculationJobData>): Promise<void> {
    if ('timeframe' in job.data && 'assetType' in job.data) {
      if ('indicatorType' in job.data) {
        // Consensus calculation job
        await this.processConsensusCalculation(job as Job<ConsensusCalculationJobData>);
      } else {
        // Signal evaluation job
        await this.processSignalEvaluation(job as Job<SignalEvaluationJobData>);
      }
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
   * 시그널 평가 스케줄 (매 10분)
   */
  @Cron('*/10 * * * *')
  async scheduleSignalEvaluation(): Promise<void> {
    logger.info('Scheduling signal evaluation');
    // 실제 구현 시 AssetRepository를 통해 자산 목록을 조회하고
    // 각 자산의 각 타임프레임에 대해 Job 추가
  }

  /**
   * 합의도 계산 스케줄 (매 10분)
   */
  @Cron('*/10 * * * *')
  async scheduleConsensusCalculation(): Promise<void> {
    logger.info('Scheduling consensus calculation');
    // 실제 구현 시 AssetRepository를 통해 자산 목록을 조회하고
    // 각 자산의 각 타임프레임에 대해 Job 추가
  }
}

