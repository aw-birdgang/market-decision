// Onchain adapter

import {
  RawOnchainData,
  RawPriceData,
  AssetType,
} from '@market-decision/core';
import { logger } from '../../../../shared/utils';
import { DataSourceAdapterPort } from '../../domain/ports';

// 예시: CryptoQuant API 또는 Glassnode API 사용
// 실제 구현 시 해당 API의 엔드포인트와 인증 방식에 맞게 수정 필요

export class OnchainAdapter implements DataSourceAdapterPort {
  readonly supportedAssetType = AssetType.CRYPTO;
  private apiKey?: string;

  constructor(apiKey?: string) {
    this.apiKey = apiKey;
  }

  async getSupportedSymbols(): Promise<string[]> {
    // Onchain 데이터는 일반적으로 BTC, ETH 등 주요 코인만 지원
    return ['BTC', 'ETH'];
  }

  async getPriceData(): Promise<RawPriceData | null> {
    // Onchain 어댑터는 가격 데이터를 제공하지 않음
    return null;
  }

  async getPriceDataByTimeframe(): Promise<RawPriceData[]> {
    // Onchain 어댑터는 가격 데이터를 제공하지 않음
    return [];
  }

  async getOnchainData(symbol: string): Promise<RawOnchainData | null> {
    try {
      if (!this.apiKey) {
        logger.warn('Onchain API key not provided');
        return null;
      }

      // 예시 구현: 실제 API에 맞게 수정 필요
      // CryptoQuant API 예시:
      // const response = await fetch(
      //   `https://api.cryptoquant.com/v1/btc/exchange-flows?exchange=binance&window=1d`,
      //   { headers: { 'Authorization': `Bearer ${this.apiKey}` } }
      // );

      // 임시 구현: 실제 API 연동 시 교체 필요
      logger.info(`Fetching onchain data for ${symbol} (not implemented yet)`);

      return {
        symbol,
        exchangeInflow: 0,
        exchangeOutflow: 0,
        timestamp: new Date(),
      };
    } catch (error) {
      logger.error(`Failed to fetch onchain data for ${symbol}`, error);
      return null;
    }
  }
}
