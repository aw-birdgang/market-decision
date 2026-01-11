# 주식(Stock) 데이터 수집 가이드

## 현재 상태

**⚠️ 주식 데이터 수집은 현재 미구현 상태입니다.**

Adapter는 구현되어 있지만, 실제 데이터 수집 로직은 아직 연결되지 않았습니다.

## 구현된 Adapter

### 1. Alpha Vantage (미국 주식)

**위치**: `apps/worker/src/features/data-collection/infrastructure/adapters/alpha-vantage.ts`

**지원 시장**:
- NYSE (뉴욕증권거래소)
- NASDAQ (나스닥)

**API 정보**:
- Base URL: `https://www.alphavantage.co/query`
- 필요한 API Key: Alpha Vantage API Key (무료/유료 플랜 제공)
- Rate Limit: 무료 플랜은 분당 5회, 일일 500회 제한

**수집 가능한 데이터**:
- 현재 가격 (`GLOBAL_QUOTE`)
- 일봉/주봉 데이터 (`TIME_SERIES_DAILY`, `TIME_SERIES_WEEKLY`)
- 분봉 데이터 (`TIME_SERIES_INTRADAY`)

**사용 예시**:
```typescript
const adapter = new AlphaVantageAdapter(apiKey);
const priceData = await adapter.getPriceData('AAPL'); // Apple 주식
```

### 2. Korea Investment & Securities (한국 주식)

**위치**: `apps/worker/src/features/data-collection/infrastructure/adapters/korea-investment.ts`

**지원 시장**:
- KOSPI (코스피)
- KOSDAQ (코스닥)

**API 정보**:
- Base URL: `https://openapi.koreainvestment.com:9443`
- 필요한 인증: App Key, App Secret (한국투자증권 Open API 신청 필요)
- OAuth 2.0 인증 필요

**수집 가능한 데이터**:
- 현재 가격 (`inquire-price`)
- 일봉/주봉 차트 데이터 (`inquire-daily-itemchartprice`)

**사용 예시**:
```typescript
const adapter = new KoreaInvestmentAdapter(appKey, appSecret);
const priceData = await adapter.getPriceData('005930'); // 삼성전자 종목코드
```

## 미구현 부분

### 1. CollectDataUseCase.collectStockData()

**현재 상태**: `throw new Error('Stock data collection not implemented yet')`

**필요한 구현**:
```typescript
async collectStockData(assetId: string, symbol: string, exchange?: string): Promise<void> {
  try {
    // Exchange에 따라 Adapter 선택
    let adapter: DataSourceAdapterPort;
    
    if (exchange === 'KRX' || exchange === 'KOSPI' || exchange === 'KOSDAQ') {
      // 한국 주식: KoreaInvestmentAdapter 사용
      adapter = this.koreaInvestmentAdapter;
    } else {
      // 미국 주식: AlphaVantageAdapter 사용 (기본)
      adapter = this.alphaVantageAdapter;
    }
    
    // 가격 데이터 수집
    const priceData = await adapter.getPriceData(symbol);
    
    if (!priceData) {
      throw new Error(`Failed to collect price data for ${symbol}`);
    }
    
    // 정규화 Job 추가
    await this.dataCollectionQueue.add('normalize-metric', {
      assetId,
      symbol,
      assetType: AssetType.STOCK,
      priceData,
      exchange,
    });
  } catch (error) {
    throw new Error(`Failed to collect stock data: ${error}`);
  }
}
```

### 2. 모듈 설정

**필요한 작업**:
- `data-collection.module.ts`에 Adapter Provider 추가
- 환경 변수에서 API Key/Secret 읽기

### 3. 스케줄러 활성화

**현재 상태**: 주석 처리됨

**필요한 작업**:
- `scheduleStockDataCollection()` 메서드 구현
- 매 5분마다 Stock Asset에 대해 데이터 수집 Job 추가

## 구현 방법

### Step 1: 환경 변수 설정

`.env` 파일에 API 키 추가:

```env
# Alpha Vantage (미국 주식)
ALPHA_VANTAGE_API_KEY=your_api_key_here

# Korea Investment (한국 주식)
KIS_APP_KEY=your_app_key_here
KIS_APP_SECRET=your_app_secret_here
```

### Step 2: 모듈에 Adapter 등록

`apps/worker/src/features/data-collection/data-collection.module.ts` 수정:

```typescript
import { AlphaVantageAdapter } from './infrastructure/adapters/alpha-vantage';
import { KoreaInvestmentAdapter } from './infrastructure/adapters/korea-investment';

@Module({
  providers: [
    // ... 기존 providers
    {
      provide: 'ALPHA_VANTAGE_ADAPTER',
      useFactory: () => {
        const apiKey = process.env.ALPHA_VANTAGE_API_KEY;
        if (!apiKey) {
          throw new Error('ALPHA_VANTAGE_API_KEY is required');
        }
        return new AlphaVantageAdapter(apiKey);
      },
    },
    {
      provide: 'KOREA_INVESTMENT_ADAPTER',
      useFactory: () => {
        const appKey = process.env.KIS_APP_KEY;
        const appSecret = process.env.KIS_APP_SECRET;
        if (!appKey || !appSecret) {
          throw new Error('KIS_APP_KEY and KIS_APP_SECRET are required');
        }
        return new KoreaInvestmentAdapter(appKey, appSecret);
      },
    },
  ],
})
```

### Step 3: CollectDataUseCase 수정

`collectStockData()` 메서드 구현:

```typescript
constructor(
  @Inject(ASSET_REPOSITORY_TOKEN) private assetRepository: AssetRepository,
  @Inject('BINANCE_ADAPTER') private binanceAdapter: DataSourceAdapterPort,
  @Inject('UPBIT_ADAPTER') private upbitAdapter: DataSourceAdapterPort,
  @Inject('ALPHA_VANTAGE_ADAPTER') private alphaVantageAdapter: DataSourceAdapterPort,
  @Inject('KOREA_INVESTMENT_ADAPTER') private koreaInvestmentAdapter: DataSourceAdapterPort,
  @Inject('DATA_COLLECTION_QUEUE') private dataCollectionQueue: JobQueuePort,
) {}

async collectStockData(assetId: string, symbol: string, exchange?: string): Promise<void> {
  try {
    // Exchange에 따라 Adapter 선택
    let adapter: DataSourceAdapterPort;
    
    if (exchange === 'KRX' || exchange === 'KOSPI' || exchange === 'KOSDAQ') {
      adapter = this.koreaInvestmentAdapter;
    } else {
      // 기본값: Alpha Vantage (미국 주식)
      adapter = this.alphaVantageAdapter;
    }
    
    // 가격 데이터 수집
    const priceData = await adapter.getPriceData(symbol);
    
    if (!priceData) {
      throw new Error(`Failed to collect price data for ${symbol}`);
    }
    
    // 정규화 Job 추가
    await this.dataCollectionQueue.add('normalize-metric', {
      assetId,
      symbol,
      assetType: AssetType.STOCK,
      priceData,
      exchange,
    });
  } catch (error) {
    throw new Error(`Failed to collect stock data: ${error}`);
  }
}
```

### Step 4: 스케줄러 활성화

`DataCollectionProcessor`의 `scheduleStockDataCollection()` 메서드 구현:

```typescript
@Cron('*/5 * * * *')
async scheduleStockDataCollection(): Promise<void> {
  logger.info('Scheduling stock data collection');
  await this.collectDataUseCase.scheduleDataCollection();
}
```

## API 키 발급 방법

### Alpha Vantage (미국 주식)

1. https://www.alphavantage.co/support/#api-key 접속
2. 이메일 주소 입력하여 무료 API Key 발급
3. 무료 플랜 제한:
   - 분당 5회 요청
   - 일일 500회 요청
   - 실시간 데이터는 15분 지연

### Korea Investment (한국 주식)

1. 한국투자증권 Open API 신청
   - https://apiportal.koreainvestment.com/ 접속
   - 계좌 개설 필요
   - App Key, App Secret 발급

2. API 사용 제한:
   - 초당 요청 제한 있음
   - 실시간 데이터 제공

## 데이터 형식

### 미국 주식 (Alpha Vantage)

**심볼 형식**: 티커 심볼 사용
- Apple: `AAPL`
- Microsoft: `MSFT`
- Tesla: `TSLA`

**응답 예시**:
```json
{
  "Global Quote": {
    "05. price": "150.00",
    "06. volume": "1000000"
  }
}
```

### 한국 주식 (Korea Investment)

**심볼 형식**: 6자리 종목코드 사용
- 삼성전자: `005930`
- SK하이닉스: `000660`
- 카카오: `035720`

**응답 예시**:
```json
{
  "rt_cd": "0",
  "output": {
    "stck_prpr": "70000",
    "acml_vol": "10000000"
  }
}
```

## 주의사항

1. **API Rate Limit**
   - Alpha Vantage: 무료 플랜은 제한적
   - Korea Investment: 초당 요청 제한 있음

2. **인증 필요**
   - Korea Investment는 OAuth 2.0 인증 필요
   - Access Token 갱신 로직 구현 필요

3. **시장 시간**
   - 미국 주식: 미국 증시 개장 시간 (한국 시간 기준 밤/새벽)
   - 한국 주식: 한국 증시 개장 시간 (09:00 ~ 15:30)

4. **데이터 지연**
   - Alpha Vantage 무료 플랜: 15분 지연
   - Korea Investment: 실시간 데이터 제공

## 향후 개선 사항

1. **다른 데이터 소스 추가**
   - Yahoo Finance API
   - Polygon.io
   - 한국거래소(KRX) 공시 API

2. **에러 핸들링 강화**
   - API 실패 시 재시도 로직
   - Rate Limit 처리

3. **데이터 검증**
   - 수집된 데이터의 유효성 검증
   - 이상치 감지

