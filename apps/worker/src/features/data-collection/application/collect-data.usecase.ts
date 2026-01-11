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
    @Inject('ALPHA_VANTAGE_ADAPTER') private alphaVantageAdapter: DataSourceAdapterPort,
    @Inject('KOREA_INVESTMENT_ADAPTER') private koreaInvestmentAdapter: DataSourceAdapterPort,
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
    try {
      // Exchange에 따라 Adapter 선택
      let adapter: DataSourceAdapterPort;
      let exchangeName: string;
      
      if (exchange === 'KRX' || exchange === 'KOSPI' || exchange === 'KOSDAQ') {
        // 한국 주식: KoreaInvestmentAdapter 사용
        adapter = this.koreaInvestmentAdapter;
        exchangeName = exchange || 'KRX';
        
        // API Key 확인
        if (!process.env.KIS_APP_KEY || !process.env.KIS_APP_SECRET) {
          throw new Error('KIS_APP_KEY and KIS_APP_SECRET are required for Korean stock data collection');
        }
      } else {
        // 미국 주식 또는 기본값: AlphaVantageAdapter 사용
        adapter = this.alphaVantageAdapter;
        exchangeName = exchange || 'NYSE/NASDAQ';
        
        // API Key 확인
        if (!process.env.ALPHA_VANTAGE_API_KEY) {
          throw new Error('ALPHA_VANTAGE_API_KEY is required for US stock data collection');
        }
      }
      
      // 현재 가격 데이터 수집
      const priceData = await adapter.getPriceData(symbol);
      
      if (!priceData) {
        throw new Error(`Failed to collect price data for ${symbol} from ${exchangeName}`);
      }
      
      // Job에 데이터 추가하여 정규화 프로세스로 전달
      await this.dataCollectionQueue.add('normalize-metric', {
        assetId,
        symbol,
        assetType: AssetType.STOCK,
        priceData,
        exchange: exchangeName,
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      throw new Error(`Failed to collect stock data for ${symbol}: ${errorMessage}`);
    }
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

  async scheduleCryptoDataCollection(): Promise<void> {
    // Crypto 자산만 조회하여 데이터 수집 Job 추가
    const cryptoAssets = await this.assetRepository.findByAssetType(AssetType.CRYPTO);

    for (const asset of cryptoAssets) {
      await this.dataCollectionQueue.add(
        'collect-data',
        {
          assetId: asset.id,
          symbol: asset.symbol,
          assetType: AssetType.CRYPTO,
          exchange: asset.exchange || undefined,
        } as DataCollectionJobData,
        {
          attempts: 3,
          backoff: {
            type: 'exponential',
            delay: 2000,
          },
          removeOnComplete: {
            age: 3600,
          },
          removeOnFail: {
            age: 86400,
          },
        },
      );
    }
  }

  async scheduleStockDataCollection(): Promise<void> {
    // Stock 자산만 조회하여 데이터 수집 Job 추가
    const stockAssets = await this.assetRepository.findByAssetType(AssetType.STOCK);

    for (const asset of stockAssets) {
      await this.dataCollectionQueue.add(
        'collect-data',
        {
          assetId: asset.id,
          symbol: asset.symbol,
          assetType: AssetType.STOCK,
          exchange: asset.exchange || undefined,
        } as DataCollectionJobData,
        {
          attempts: 3,
          backoff: {
            type: 'exponential',
            delay: 2000,
          },
          removeOnComplete: {
            age: 3600,
          },
          removeOnFail: {
            age: 86400,
          },
        },
      );
    }
  }
}
