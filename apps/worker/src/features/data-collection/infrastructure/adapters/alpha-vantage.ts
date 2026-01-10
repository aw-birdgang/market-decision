// Alpha Vantage API adapter

import {
  RawPriceData,
  AssetType,
  Timeframe,
} from '@market-decision/core';
import { logger } from '../../../../shared/utils';
import { DataSourceAdapterPort } from '../../domain/ports';

const ALPHA_VANTAGE_API_BASE = 'https://www.alphavantage.co/query';

const TIMEFRAME_MAP: Record<Timeframe, string> = {
  [Timeframe.M15]: '15min',
  [Timeframe.H1]: '60min',
  [Timeframe.H4]: '240min',
  [Timeframe.D1]: 'daily',
  [Timeframe.W1]: 'weekly',
};

// Alpha Vantage API response types
interface AlphaVantageErrorResponse {
  'Error Message'?: string;
  Note?: string;
}

interface AlphaVantageGlobalQuote {
  'Global Quote': {
    '05. price': string;
    '06. volume': string;
  };
}

interface AlphaVantageTimeSeries {
  [key: string]: {
    '4. close': string;
    '5. volume': string;
  };
}

function isAlphaVantageErrorResponse(data: unknown): data is AlphaVantageErrorResponse {
  return (
    typeof data === 'object' &&
    data !== null &&
    ('Error Message' in data || 'Note' in data)
  );
}

function isAlphaVantageGlobalQuote(data: unknown): data is AlphaVantageGlobalQuote {
  return (
    typeof data === 'object' &&
    data !== null &&
    'Global Quote' in data &&
    typeof (data as Record<string, unknown>)['Global Quote'] === 'object'
  );
}

function isAlphaVantageTimeSeries(data: unknown, key: string): data is Record<string, AlphaVantageTimeSeries> {
  return (
    typeof data === 'object' &&
    data !== null &&
    key in data &&
    typeof (data as Record<string, unknown>)[key] === 'object'
  );
}

export class AlphaVantageAdapter implements DataSourceAdapterPort {
  readonly supportedAssetType = AssetType.STOCK;
  private apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async getSupportedSymbols(): Promise<string[]> {
    // Alpha Vantage는 심볼 목록 API가 없으므로 빈 배열 반환
    // 실제 사용 시 미국 주식 심볼을 직접 지정
    return [];
  }

  async getPriceData(symbol: string): Promise<RawPriceData | null> {
    try {
      const params = new URLSearchParams({
        function: 'GLOBAL_QUOTE',
        symbol,
        apikey: this.apiKey,
      });

      const response = await fetch(`${ALPHA_VANTAGE_API_BASE}?${params}`);
      const data: unknown = await response.json();

      if (isAlphaVantageErrorResponse(data)) {
        logger.warn(`Alpha Vantage API error for ${symbol}:`, data);
        return null;
      }

      if (!isAlphaVantageGlobalQuote(data)) {
        return null;
      }

      const quote = data['Global Quote'];
      return {
        symbol,
        price: parseFloat(quote['05. price']),
        volume: parseFloat(quote['06. volume']),
        timestamp: new Date(),
        exchange: 'NYSE/NASDAQ',
      };
    } catch (error) {
      logger.error(`Failed to fetch Alpha Vantage price for ${symbol}`, error);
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
        logger.warn(`Unsupported timeframe for Alpha Vantage: ${timeframe}`);
        return [];
      }

      const functionName =
        timeframe === Timeframe.D1 || timeframe === Timeframe.W1
          ? 'TIME_SERIES_DAILY'
          : 'TIME_SERIES_INTRADAY';

      const params = new URLSearchParams({
        function: functionName,
        symbol,
        apikey: this.apiKey,
      });

      if (functionName === 'TIME_SERIES_INTRADAY') {
        params.append('interval', interval);
      }

      const response = await fetch(`${ALPHA_VANTAGE_API_BASE}?${params}`);
      const data: unknown = await response.json();

      if (isAlphaVantageErrorResponse(data)) {
        logger.warn(`Alpha Vantage chart error for ${symbol}:`, data);
        return [];
      }

      const timeSeriesKey =
        functionName === 'TIME_SERIES_DAILY'
          ? 'Time Series (Daily)'
          : `Time Series (${interval})`;

      if (!isAlphaVantageTimeSeries(data, timeSeriesKey)) {
        return [];
      }

      const timeSeries = data[timeSeriesKey];
      const results: RawPriceData[] = [];
      for (const [timestamp, values] of Object.entries(timeSeries)) {
        const date = new Date(timestamp);
        if (startTime && date < startTime) continue;
        if (endTime && date > endTime) continue;

        if (
          typeof values === 'object' &&
          values !== null &&
          '4. close' in values &&
          '5. volume' in values
        ) {
          results.push({
            symbol,
            price: parseFloat(String(values['4. close'])),
            volume: parseFloat(String(values['5. volume'])),
            timestamp: date,
            exchange: 'NYSE/NASDAQ',
          });
        }
      }

      return results.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
    } catch (error) {
      logger.error(`Failed to fetch Alpha Vantage chart for ${symbol}`, error);
      return [];
    }
  }
}

