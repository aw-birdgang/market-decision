// Korea Investment & Securities API adapter

import {
  RawPriceData,
  AssetType,
  Timeframe,
} from '@market-decision/core';
import { logger } from '../../../../shared/utils';
import { DataSourceAdapterPort } from '../../domain/ports';

const KIS_API_BASE = 'https://openapi.koreainvestment.com:9443';

// Korea Investment API response types
interface KISAccessTokenResponse {
  access_token?: string;
}

interface KISPriceResponse {
  rt_cd: string;
  output?: {
    stck_prpr: string;
    acml_vol: string;
  };
}

interface KISChartResponse {
  rt_cd: string;
  output2?: Array<{
    stck_clpr: string;
    acml_vol: string;
    stck_bsop_date: string;
  }>;
}

function isKISAccessTokenResponse(data: unknown): data is KISAccessTokenResponse {
  return (
    typeof data === 'object' &&
    data !== null &&
    'access_token' in data
  );
}

function isKISPriceResponse(data: unknown): data is KISPriceResponse {
  return (
    typeof data === 'object' &&
    data !== null &&
    'rt_cd' in data
  );
}

function isKISChartResponse(data: unknown): data is KISChartResponse {
  return (
    typeof data === 'object' &&
    data !== null &&
    'rt_cd' in data
  );
}

const TIMEFRAME_MAP: Record<Timeframe, string> = {
  [Timeframe.M15]: '15', // Not typically used for stocks
  [Timeframe.H1]: '60', // Not typically used for stocks
  [Timeframe.H4]: '240', // Not typically used for stocks
  [Timeframe.D1]: 'D',
  [Timeframe.W1]: 'W',
};

export class KoreaInvestmentAdapter implements DataSourceAdapterPort {
  readonly supportedAssetType = AssetType.STOCK;
  private appKey: string;
  private appSecret: string;
  private accessToken?: string;

  constructor(appKey: string, appSecret: string) {
    this.appKey = appKey;
    this.appSecret = appSecret;
  }

  private async getAccessToken(): Promise<string | null> {
    try {
      const response = await fetch(`${KIS_API_BASE}/oauth2/tokenP`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          grant_type: 'client_credentials',
          appkey: this.appKey,
          appsecret: this.appSecret,
        }),
      });

      const data: unknown = await response.json();
      if (isKISAccessTokenResponse(data) && data.access_token) {
        this.accessToken = data.access_token;
        return data.access_token;
      }

      logger.error('Failed to get Korea Investment access token', data);
      return null;
    } catch (error) {
      logger.error('Failed to authenticate with Korea Investment API', error);
      return null;
    }
  }

  async getSupportedSymbols(): Promise<string[]> {
    // 한국투자증권 API는 심볼 목록 API가 제한적이므로
    // 실제 사용 시 KOSPI/KOSDAQ 상장 종목 목록을 별도로 관리 필요
    return [];
  }

  async getPriceData(symbol: string): Promise<RawPriceData | null> {
    try {
      if (!this.accessToken) {
        const token = await this.getAccessToken();
        if (!token) return null;
      }

      const response = await fetch(
        `${KIS_API_BASE}/uapi/domestic-stock/v1/quotations/inquire-price?fid_cond_mrkt_div_code=J&fid_input_iscd=${symbol}`,
        {
          headers: {
            'Authorization': `Bearer ${this.accessToken}`,
            'appkey': this.appKey,
            'appsecret': this.appSecret,
            'tr_id': 'FHKST01010100',
          },
        },
      );

      const data: unknown = await response.json();

      if (!isKISPriceResponse(data) || data.rt_cd !== '0' || !data.output) {
        logger.warn(`Korea Investment API error for ${symbol}:`, data);
        return null;
      }

      return {
        symbol,
        price: parseFloat(data.output.stck_prpr),
        volume: parseFloat(data.output.acml_vol),
        timestamp: new Date(),
        exchange: 'KRX',
      };
    } catch (error) {
      logger.error(`Failed to fetch Korea Investment price for ${symbol}`, error);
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
      if (!this.accessToken) {
        const token = await this.getAccessToken();
        if (!token) return [];
      }

      const period = TIMEFRAME_MAP[timeframe];
      if (!period || (period !== 'D' && period !== 'W')) {
        logger.warn(`Unsupported timeframe for Korea Investment: ${timeframe}`);
        return [];
      }

      const response = await fetch(
        `${KIS_API_BASE}/uapi/domestic-stock/v1/quotations/inquire-daily-itemchartprice?fid_cond_mrkt_div_code=J&fid_input_iscd=${symbol}&fid_input_date_1=${startTime?.toISOString().split('T')[0] || ''}&fid_input_date_2=${endTime?.toISOString().split('T')[0] || ''}&fid_period_div_code=${period}`,
        {
          headers: {
            'Authorization': `Bearer ${this.accessToken}`,
            'appkey': this.appKey,
            'appsecret': this.appSecret,
            'tr_id': 'FHKST03010100',
          },
        },
      );

      const data: unknown = await response.json();

      if (!isKISChartResponse(data) || data.rt_cd !== '0' || !data.output2) {
        logger.warn(`Korea Investment chart error for ${symbol}:`, data);
        return [];
      }

      return data.output2.map((item) => ({
        symbol,
        price: parseFloat(item.stck_clpr),
        volume: parseFloat(item.acml_vol),
        timestamp: new Date(item.stck_bsop_date),
        exchange: 'KRX',
      }));
    } catch (error) {
      logger.error(`Failed to fetch Korea Investment chart for ${symbol}`, error);
      return [];
    }
  }
}

