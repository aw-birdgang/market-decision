// Data Source Adapter Port (Interface)

import { AssetType, Timeframe } from '../../../types';

export interface RawPriceData {
  symbol: string;
  price: number;
  volume?: number;
  timestamp: Date;
  exchange?: string;
}

export interface RawFundingRateData {
  symbol: string;
  fundingRate: number;
  timestamp: Date;
}

export interface RawOpenInterestData {
  symbol: string;
  openInterest: number;
  timestamp: Date;
}

export interface RawOnchainData {
  symbol: string;
  exchangeInflow?: number;
  exchangeOutflow?: number;
  timestamp: Date;
}

export interface DataSourceAdapter {
  /**
   * 어댑터가 지원하는 자산 타입
   */
  readonly supportedAssetType: AssetType;

  /**
   * 어댑터가 지원하는 심볼 목록
   */
  getSupportedSymbols(): Promise<string[]>;

  /**
   * 현재 가격 데이터 조회
   */
  getPriceData(symbol: string): Promise<RawPriceData | null>;

  /**
   * 가격 데이터 조회 (타임프레임별)
   */
  getPriceDataByTimeframe(
    symbol: string,
    timeframe: Timeframe,
    startTime?: Date,
    endTime?: Date,
  ): Promise<RawPriceData[]>;

  /**
   * 펀딩비 조회 (Crypto만 지원)
   */
  getFundingRate?(symbol: string): Promise<RawFundingRateData | null>;

  /**
   * 미체결약정 조회 (Crypto만 지원)
   */
  getOpenInterest?(symbol: string): Promise<RawOpenInterestData | null>;

  /**
   * 온체인 데이터 조회 (Crypto만 지원)
   */
  getOnchainData?(symbol: string): Promise<RawOnchainData | null>;
}

