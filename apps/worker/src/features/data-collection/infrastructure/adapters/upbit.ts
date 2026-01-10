// Upbit adapter

import {
  RawPriceData,
  AssetType,
  Timeframe,
} from '@market-decision/core';
import { logger } from '../../../../shared/utils';
import { DataSourceAdapterPort } from '../../domain/ports';

const UPBIT_API_BASE = 'https://api.upbit.com/v1';

// Upbit API response types
interface UpbitMarket {
  market: string;
}

function isUpbitMarketArray(data: unknown): data is UpbitMarket[] {
  return Array.isArray(data) && data.every(
    (item) => typeof item === 'object' && item !== null && 'market' in item
  );
}

const TIMEFRAME_MAP: Record<Timeframe, string> = {
  [Timeframe.M15]: 'minutes/15',
  [Timeframe.H1]: 'minutes/60',
  [Timeframe.H4]: 'minutes/240',
  [Timeframe.D1]: 'days',
  [Timeframe.W1]: 'weeks',
};

export class UpbitAdapter implements DataSourceAdapterPort {
  readonly supportedAssetType = AssetType.CRYPTO;

  async getSupportedSymbols(): Promise<string[]> {
    try {
      const response = await fetch(`${UPBIT_API_BASE}/market/all`);
      const data: unknown = await response.json();
      
      if (!isUpbitMarketArray(data)) {
        throw new Error('Invalid Upbit market response');
      }
      
      return data
        .filter((m) => m.market.startsWith('KRW-'))
        .map((m) => m.market.replace('KRW-', ''));
    } catch (error) {
      logger.error('Failed to fetch Upbit symbols', error);
      throw error;
    }
  }

  async getPriceData(symbol: string): Promise<RawPriceData | null> {
    try {
      const market = `KRW-${symbol}`;
      const response = await fetch(`${UPBIT_API_BASE}/ticker?markets=${market}`);
      const data = await response.json();

      if (!Array.isArray(data) || data.length === 0 || data[0].error) {
        logger.warn(`Upbit API error for ${symbol}:`, data);
        return null;
      }

      const ticker = data[0];
      return {
        symbol,
        price: ticker.trade_price,
        volume: ticker.acc_trade_volume_24h,
        timestamp: new Date(),
        exchange: 'UPBIT',
      };
    } catch (error) {
      logger.error(`Failed to fetch Upbit price for ${symbol}`, error);
      return null;
    }
  }

  async getPriceDataByTimeframe(
    symbol: string,
    timeframe: Timeframe,
    startTime?: Date,
    endTime?: Date,
  ): Promise<RawPriceData[]> {
    try {
      const market = `KRW-${symbol}`;
      const unit = TIMEFRAME_MAP[timeframe];
      if (!unit) {
        logger.warn(`Unsupported timeframe for Upbit: ${timeframe}`);
        return [];
      }

      const params = new URLSearchParams({
        market,
        count: '200',
      });

      if (startTime) {
        params.append('to', startTime.toISOString());
      }

      const response = await fetch(`${UPBIT_API_BASE}/candles/${unit}?${params}`);
      const data = await response.json();

      if (Array.isArray(data) && data.length > 0) {
        return data.map((candle: any) => ({
          symbol,
          price: candle.trade_price,
          volume: candle.candle_acc_trade_volume,
          timestamp: new Date(candle.candle_date_time_kst),
          exchange: 'UPBIT',
        }));
      }

      return [];
    } catch (error) {
      logger.error(`Failed to fetch Upbit candles for ${symbol}`, error);
      return [];
    }
  }
}
