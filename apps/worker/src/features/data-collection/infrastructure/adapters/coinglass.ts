// Coinglass adapter

import {
  RawFundingRateData,
  RawOpenInterestData,
  RawPriceData,
  AssetType,
} from '@market-decision/core';
import { logger } from '../../../../shared/utils';
import { DataSourceAdapterPort } from '../../domain/ports';

const COINGLASS_API_BASE = 'https://open-api.coinglass.com/public/v2';

// Coinglass API response types
interface CoinglassResponse<T> {
  code: number;
  data?: T;
}

interface CoinglassFundingRateItem {
  symbol: string;
  fundingRate: number;
}

interface CoinglassOpenInterestItem {
  symbol: string;
  sumOpenInterest: number;
}

function isCoinglassResponse<T>(data: unknown): data is CoinglassResponse<T> {
  return (
    typeof data === 'object' &&
    data !== null &&
    'code' in data &&
    typeof (data as Record<string, unknown>).code === 'number'
  );
}

function isCoinglassFundingRateItem(data: unknown): data is CoinglassFundingRateItem {
  return (
    typeof data === 'object' &&
    data !== null &&
    'symbol' in data &&
    'fundingRate' in data
  );
}

function isCoinglassOpenInterestItem(data: unknown): data is CoinglassOpenInterestItem {
  return (
    typeof data === 'object' &&
    data !== null &&
    'symbol' in data &&
    'sumOpenInterest' in data
  );
}

export class CoinglassAdapter implements DataSourceAdapterPort {
  readonly supportedAssetType = AssetType.CRYPTO;
  private apiKey?: string;

  constructor(apiKey?: string) {
    this.apiKey = apiKey;
  }

  async getSupportedSymbols(): Promise<string[]> {
    // Coinglass는 심볼 목록 API가 없으므로 빈 배열 반환
    // 실제 사용 시 Binance나 다른 소스의 심볼을 사용
    return [];
  }

  async getPriceData(): Promise<RawPriceData | null> {
    // Coinglass는 가격 데이터를 제공하지 않음
    return null;
  }

  async getPriceDataByTimeframe(): Promise<RawPriceData[]> {
    // Coinglass는 가격 데이터를 제공하지 않음
    return [];
  }

  async getFundingRate(symbol: string): Promise<RawFundingRateData | null> {
    try {
      if (!this.apiKey) {
        logger.warn('Coinglass API key not provided');
        return null;
      }

      const response = await fetch(`${COINGLASS_API_BASE}/funding-rate`, {
        headers: {
          'coinglassSecret': this.apiKey,
        },
      });
      const data: unknown = await response.json();

      if (!isCoinglassResponse<CoinglassFundingRateItem[]>(data) || data.code !== 0 || !data.data) {
        logger.warn(`Coinglass funding rate error for ${symbol}:`, data);
        return null;
      }

      const symbolData = data.data.find((item) =>
        isCoinglassFundingRateItem(item) && item.symbol.includes(symbol.toUpperCase()),
      );

      if (!symbolData) {
        return null;
      }

      return {
        symbol,
        fundingRate: symbolData.fundingRate || 0,
        timestamp: new Date(),
      };
    } catch (error) {
      logger.error(`Failed to fetch Coinglass funding rate for ${symbol}`, error);
      return null;
    }
  }

  async getOpenInterest(symbol: string): Promise<RawOpenInterestData | null> {
    try {
      if (!this.apiKey) {
        logger.warn('Coinglass API key not provided');
        return null;
      }

      const response = await fetch(`${COINGLASS_API_BASE}/open_interest`, {
        headers: {
          'coinglassSecret': this.apiKey,
        },
      });
      const data: unknown = await response.json();

      if (!isCoinglassResponse<CoinglassOpenInterestItem[]>(data) || data.code !== 0 || !data.data) {
        logger.warn(`Coinglass open interest error for ${symbol}:`, data);
        return null;
      }

      const symbolData = data.data.find((item) =>
        isCoinglassOpenInterestItem(item) && item.symbol.includes(symbol.toUpperCase()),
      );

      if (!symbolData) {
        return null;
      }

      return {
        symbol,
        openInterest: symbolData.sumOpenInterest || 0,
        timestamp: new Date(),
      };
    } catch (error) {
      logger.error(`Failed to fetch Coinglass open interest for ${symbol}`, error);
      return null;
    }
  }
}
