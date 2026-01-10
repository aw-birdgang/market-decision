// Collect Data Use Case
// Application layer - orchestrates domain logic and infrastructure

import { Injectable, Inject } from '@nestjs/common';
import { AssetRepository } from '@market-decision/core';
import { AssetType } from '@market-decision/core';
import { ASSET_REPOSITORY_TOKEN } from '@infrastructure/repositories/repository.tokens';
import { DataSourceAdapterPort, JobQueuePort } from '../domain/ports';

export interface DataCollectionJobData {
  assetId: string;
  symbol: string;
  assetType: AssetType;
  exchange?: string;
}

@Injectable()
export class CollectDataUseCase {
  constructor(
    @Inject(ASSET_REPOSITORY_TOKEN) private assetRepository: AssetRepository,
    @Inject('BINANCE_ADAPTER') private binanceAdapter: DataSourceAdapterPort,
    @Inject('UPBIT_ADAPTER') private upbitAdapter: DataSourceAdapterPort,
    @Inject('DATA_COLLECTION_QUEUE') private dataCollectionQueue: JobQueuePort,
  ) {}

  async collectCryptoData(assetId: string, symbol: string, exchange?: string): Promise<void> {
    try {
      const adapter = exchange === 'UPBIT' ? this.upbitAdapter : this.binanceAdapter;
      
      // 현재 가격 데이터 수집
      const priceData = await adapter.getPriceData(
        exchange === 'UPBIT' ? symbol : `${symbol}USDT`,
      );

      if (!priceData) {
        throw new Error(`Failed to collect price data for ${symbol}`);
      }

      // Job에 데이터 추가하여 정규화 프로세스로 전달
      await this.dataCollectionQueue.add('normalize-metric', {
        assetId,
        symbol,
        assetType: AssetType.CRYPTO,
        priceData,
        exchange,
      });

      // 펀딩비 및 OI 데이터 수집 (Binance만)
      if ((exchange === 'BINANCE' || !exchange) && adapter.getFundingRate) {
        const fundingRate = await adapter.getFundingRate(`${symbol}USDT`);
        const openInterest = adapter.getOpenInterest 
          ? await adapter.getOpenInterest(`${symbol}USDT`)
          : null;

        if (fundingRate) {
          await this.dataCollectionQueue.add('normalize-funding-rate', {
            assetId,
            symbol,
            fundingRate,
          });
        }

        if (openInterest) {
          await this.dataCollectionQueue.add('normalize-open-interest', {
            assetId,
            symbol,
            openInterest,
          });
        }
      }
    } catch (error) {
      throw new Error(`Failed to collect crypto data: ${error}`);
    }
  }

  async collectStockData(assetId: string, symbol: string, exchange?: string): Promise<void> {
    // Stock 데이터 수집은 추후 구현
    // Alpha Vantage 또는 한국투자증권 API 사용
    throw new Error('Stock data collection not implemented yet');
  }

  async scheduleDataCollection(): Promise<void> {
    // 모든 자산에 대해 데이터 수집 Job 추가
    const assets = await this.assetRepository.findAll();

    for (const asset of assets) {
      await this.dataCollectionQueue.add(
        'collect-data',
        {
          assetId: asset.id,
          symbol: asset.symbol,
          assetType: asset.assetType,
          exchange: asset.exchange || undefined,
        } as DataCollectionJobData,
        {
          attempts: 3,
          backoff: {
            type: 'exponential',
            delay: 2000,
          },
          removeOnComplete: {
            age: 3600, // 1시간 후 완료된 Job 삭제
          },
          removeOnFail: {
            age: 86400, // 24시간 후 실패한 Job 삭제
          },
        },
      );
    }
  }
}
