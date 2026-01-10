// Core types and enums

export enum AssetType {
  CRYPTO = 'CRYPTO',
  STOCK = 'STOCK',
}

export enum Timeframe {
  M15 = 'M15',  // Crypto: 15분
  H1 = 'H1',    // Crypto: 1시간
  H4 = 'H4',    // Crypto: 4시간
  D1 = 'D1',    // Stock: 1일
  W1 = 'W1',    // Stock: 1주
}

export enum IndicatorType {
  RSI = 'RSI',
  MACD = 'MACD',
  MA = 'MA',
  ATR = 'ATR',
  VOLUME = 'VOLUME',
  FUNDING_RATE = 'FUNDING_RATE',  // Crypto only
  OPEN_INTEREST = 'OPEN_INTEREST', // Crypto only
}

export enum SignalType {
  OVERHEAT = 'OVERHEAT',
  TREND_CHANGE = 'TREND_CHANGE',
  RISK_WARNING = 'RISK_WARNING',
  OPPORTUNITY = 'OPPORTUNITY',
}

export enum SignalLevel {
  ENTRY_CONSIDER = 'ENTRY_CONSIDER',  // 진입 고려
  WAIT = 'WAIT',                      // 관망
  RISK_WARNING = 'RISK_WARNING',      // 리스크 주의
}

export interface IndicatorDirection {
  indicatorType: IndicatorType;
  value: number;
  direction: 'BULLISH' | 'BEARISH' | 'NEUTRAL';
  strength: number; // 0-100
}
