// Binance adapter

import {
  RawPriceData,
  RawFundingRateData,
  RawOpenInterestData,
  AssetType,
  Timeframe,
} from '@market-decision/core';
import { logger } from '../../../../shared/utils';
import { DataSourceAdapterPort } from '../../domain/ports';

const BINANCE_API_BASE = 'https://api.binance.com/api/v3';
const BINANCE_FUTURES_API_BASE = 'https://fapi.binance.com/fapi/v1';

const TIMEFRAME_MAP: Record<Timeframe, string> = {
  [Timeframe.M15]: '15m',
  [Timeframe.H1]: '1h',
  [Timeframe.H4]: '4h',
  [Timeframe.D1]: '1d',
  [Timeframe.W1]: '1w',
};

// Binance API response types
interface BinanceExchangeInfo {
  symbols: Array<{
    symbol: string;
    status: string;
  }>;
}

interface BinanceTicker {
  lastPrice: string;
  volume: string;
  code?: number;
}

interface BinancePremiumIndex {
  lastFundingRate: string;
  code?: number;
}

interface BinanceOpenInterest {
  openInterest: string;
  code?: number;
}

function isBinanceExchangeInfo(data: unknown): data is BinanceExchangeInfo {
  return (
    typeof data === 'object' &&
    data !== null &&
    'symbols' in data &&
    Array.isArray((data as Record<string, unknown>).symbols)
  );
}

function isBinanceTicker(data: unknown): data is BinanceTicker {
  return (
    typeof data === 'object' &&
    data !== null &&
    'lastPrice' in data &&
    'volume' in data
  );
}

function isBinancePremiumIndex(data: unknown): data is BinancePremiumIndex {
  return (
    typeof data === 'object' &&
    data !== null &&
    'lastFundingRate' in data
  );
}

function isBinanceOpenInterest(data: unknown): data is BinanceOpenInterest {
  return (
    typeof data === 'object' &&
    data !== null &&
    'openInterest' in data
  );
}

export class BinanceAdapter implements DataSourceAdapterPort {
  readonly supportedAssetType = AssetType.CRYPTO;

  async getSupportedSymbols(): Promise<string[]> {
    try {
      const response = await fetch(`${BINANCE_API_BASE}/exchangeInfo`);
      const data: unknown = await response.json();
      
      if (!isBinanceExchangeInfo(data)) {
        throw new Error('Invalid Binance exchange info response');
      }
      
      return data.symbols
        .filter((s) => s.status === 'TRADING')
        .map((s) => s.symbol);
    } catch (error) {
      logger.error('Failed to fetch Binance symbols', error);
      throw error;
    }
  }

  async getPriceData(symbol: string): Promise<RawPriceData | null> {
    try {
      const ticker = symbol.replace('USDT', '');
      const response = await fetch(`${BINANCE_API_BASE}/ticker/24hr?symbol=${symbol}`);
      const data: unknown = await response.json();

      if (!isBinanceTicker(data)) {
        logger.warn(`Binance API error for ${symbol}:`, data);
        return null;
      }

      if ('code' in data && data.code) {
        logger.warn(`Binance API error for ${symbol}:`, data);
        return null;
      }

      return {
        symbol: ticker,
        price: parseFloat(data.lastPrice),
        volume: parseFloat(data.volume),
        timestamp: new Date(),
        exchange: 'BINANCE',
      };
    } catch (error) {
      logger.error(`Failed to fetch Binance price for ${symbol}`, error);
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
      const interval = TIMEFRAME_MAP[timeframe];
      if (!interval) {
        logger.warn(`Unsupported timeframe for Binance: ${timeframe}`);
        return [];
      }

      const params = new URLSearchParams({
        symbol,
        interval,
        limit: '500',
      });

      if (startTime) {
        params.append('startTime', startTime.getTime().toString());
      }
      if (endTime) {
        params.append('endTime', endTime.getTime().toString());
      }

      const response = await fetch(`${BINANCE_API_BASE}/klines?${params}`);
      const data = await response.json();

      if (Array.isArray(data) && data.length > 0 && Array.isArray(data[0])) {
        return data.map((candle: number[]) => ({
          symbol: symbol.replace('USDT', ''),
          price: parseFloat(candle[4] as unknown as string), // Close price
          volume: parseFloat(candle[5] as unknown as string),
          timestamp: new Date(candle[0] as number),
          exchange: 'BINANCE',
        }));
      }

      return [];
    } catch (error) {
      logger.error(`Failed to fetch Binance klines for ${symbol}`, error);
      return [];
    }
  }

  async getFundingRate(symbol: string): Promise<RawFundingRateData | null> {
    try {
      const futuresSymbol = symbol.includes('USDT') ? symbol : `${symbol}USDT`;
      const response = await fetch(
        `${BINANCE_FUTURES_API_BASE}/premiumIndex?symbol=${futuresSymbol}`,
      );
      const data: unknown = await response.json();

      if (!isBinancePremiumIndex(data)) {
        logger.warn(`Binance funding rate error for ${symbol}:`, data);
        return null;
      }

      if ('code' in data && data.code) {
        logger.warn(`Binance funding rate error for ${symbol}:`, data);
        return null;
      }

      return {
        symbol: symbol.replace('USDT', ''),
        fundingRate: parseFloat(data.lastFundingRate),
        timestamp: new Date(),
      };
    } catch (error) {
      logger.error(`Failed to fetch Binance funding rate for ${symbol}`, error);
      return null;
    }
  }

  async getOpenInterest(symbol: string): Promise<RawOpenInterestData | null> {
    try {
      const futuresSymbol = symbol.includes('USDT') ? symbol : `${symbol}USDT`;
      const response = await fetch(
        `${BINANCE_FUTURES_API_BASE}/openInterest?symbol=${futuresSymbol}`,
      );
      const data: unknown = await response.json();

      if (!isBinanceOpenInterest(data)) {
        logger.warn(`Binance open interest error for ${symbol}:`, data);
        return null;
      }

      if ('code' in data && data.code) {
        logger.warn(`Binance open interest error for ${symbol}:`, data);
        return null;
      }

      return {
        symbol: symbol.replace('USDT', ''),
        openInterest: parseFloat(data.openInterest),
        timestamp: new Date(),
      };
    } catch (error) {
      logger.error(`Failed to fetch Binance open interest for ${symbol}`, error);
      return null;
    }
  }
}
