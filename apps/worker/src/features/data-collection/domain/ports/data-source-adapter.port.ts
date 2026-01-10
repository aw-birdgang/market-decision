// Data source adapter port (interface)
// Domain layer - defines the contract for data source adapters

import {
  RawPriceData,
  RawFundingRateData,
  RawOpenInterestData,
  AssetType,
} from '@market-decision/core';

export interface DataSourceAdapterPort {
  readonly supportedAssetType: AssetType;
  getPriceData(symbol: string): Promise<RawPriceData | null>;
  getFundingRate?(symbol: string): Promise<RawFundingRateData | null>;
  getOpenInterest?(symbol: string): Promise<RawOpenInterestData | null>;
}

