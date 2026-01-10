import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Cron, CronExpression } from '@nestjs/schedule';
import { CollectDataUseCase, DataCollectionJobData } from '../application/collect-data.usecase';
import { NormalizeMetricUseCase } from '../application/normalize-metric.usecase';
import { logger } from '../../../shared/utils';
import { AssetType } from '@market-decision/core';

@Processor('data-collection')
export class DataCollectionProcessor extends WorkerHost {
  constructor(
    private collectDataUseCase: CollectDataUseCase,
    private normalizeMetricUseCase: NormalizeMetricUseCase,
  ) {
    super();
  }

  /**
   * Job 처리 - 모든 job 타입을 처리
   */
  async process(job: Job<any>): Promise<void> {
    const jobName = job.name;

    try {
      switch (jobName) {
        case 'collect-data': {
          const data = job.data as DataCollectionJobData;
          logger.info(`Processing data collection job for ${data.symbol}`, {
      jobId: job.id,
            assetId: data.assetId,
    });

          if (data.assetType === AssetType.CRYPTO) {
            await this.collectDataUseCase.collectCryptoData(
              data.assetId,
              data.symbol,
              data.exchange,
        );
          } else if (data.assetType === AssetType.STOCK) {
            await this.collectDataUseCase.collectStockData(
              data.assetId,
              data.symbol,
              data.exchange,
        );
      }
          break;
    }

        case 'normalize-metric': {
    logger.info(`Processing normalize metric job for ${job.data.symbol}`, {
      jobId: job.id,
    });

          await this.normalizeMetricUseCase.normalizePriceData(
        job.data.assetId,
        job.data.priceData,
        job.data.assetType,
      );
          break;
        }

        case 'normalize-funding-rate': {
          logger.info(`Processing normalize funding rate job for ${job.data.symbol}`, {
            jobId: job.id,
          });
          // TODO: Implement funding rate normalization
          break;
        }

        case 'normalize-open-interest': {
          logger.info(`Processing normalize open interest job for ${job.data.symbol}`, {
            jobId: job.id,
          });
          // TODO: Implement open interest normalization
          break;
        }

        default:
          logger.warn(`Unknown job name: ${jobName}`, { jobId: job.id });
          throw new Error(`Unknown job name: ${jobName}`);
      }
    } catch (error) {
      logger.error(`Failed to process job: ${jobName}`, {
        jobId: job.id,
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  /**
   * Crypto 데이터 수집 스케줄 (매 1분)
   */
  @Cron(CronExpression.EVERY_MINUTE)
  async scheduleCryptoDataCollection(): Promise<void> {
    logger.info('Scheduling crypto data collection');
    await this.collectDataUseCase.scheduleDataCollection();
  }

  /**
   * Stock 데이터 수집 스케줄 (매 5분)
   */
  @Cron('*/5 * * * *')
  async scheduleStockDataCollection(): Promise<void> {
    logger.info('Scheduling stock data collection');
    // Stock 데이터 수집은 추후 구현
  }
}

