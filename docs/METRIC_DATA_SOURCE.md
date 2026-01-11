# Metric 데이터 소스 가이드

## 개요

Metric 데이터는 **외부 거래소 API**에서 실시간으로 수집되어 데이터베이스에 저장됩니다.

## 데이터 소스

### 1. Crypto (암호화폐)

#### Binance (바이낸스)
- **API Base URL**: 
  - 현물: `https://api.binance.com/api/v3`
  - 선물: `https://fapi.binance.com/fapi/v1`
- **지원 데이터**:
  - 가격 (Price): `/ticker/24hr` 엔드포인트
  - 거래량 (Volume): `/ticker/24hr` 엔드포인트
  - 펀딩비 (Funding Rate): `/premiumIndex` 엔드포인트
  - 미체결약정 (Open Interest): `/openInterest` 엔드포인트
- **기본 거래소**: Asset의 exchange가 지정되지 않으면 Binance 사용

#### Upbit (업비트)
- **API Base URL**: `https://api.upbit.com/v1`
- **지원 데이터**:
  - 가격 (Price): `/ticker` 엔드포인트
  - 거래량 (Volume): `/ticker` 엔드포인트
- **사용 조건**: Asset의 exchange가 'UPBIT'으로 지정된 경우

### 2. Stock (주식) - 미구현
- Alpha Vantage API (예정)
- 한국투자증권 API (예정)

## 데이터 수집 흐름

```
1. 스케줄러 실행 (매 1분)
   ↓
2. CollectDataUseCase.scheduleDataCollection()
   - 모든 Asset 조회
   - 각 Asset에 대해 데이터 수집 Job 추가
   ↓
3. DataCollectionProcessor.process()
   - 'collect-data' Job 처리
   ↓
4. CollectDataUseCase.collectCryptoData()
   - BinanceAdapter 또는 UpbitAdapter 호출
   - getPriceData() 메서드로 가격/거래량 데이터 수집
   ↓
5. 정규화 Job 추가
   - 'normalize-metric' Job을 큐에 추가
   ↓
6. NormalizeMetricUseCase.normalizePriceData()
   - RawPriceData를 Metric 엔티티로 변환
   - 각 타임프레임별로 Metric 생성 (Crypto: M15, H1, H4)
   ↓
7. MetricRepository.createMany()
   - 데이터베이스에 저장
```

## 코드 위치

### 데이터 수집
- **UseCase**: `apps/worker/src/features/data-collection/application/collect-data.usecase.ts`
- **Processor**: `apps/worker/src/features/data-collection/processors/data-collection.processor.ts`
- **Adapters**: 
  - `apps/worker/src/features/data-collection/infrastructure/adapters/binance.ts`
  - `apps/worker/src/features/data-collection/infrastructure/adapters/upbit.ts`

### 데이터 정규화
- **UseCase**: `apps/worker/src/features/data-collection/application/normalize-metric.usecase.ts`
- **Repository**: `apps/worker/src/infrastructure/repositories/prisma-metric.repository.ts`

## 스케줄러 설정

### Crypto 데이터 수집
- **주기**: 매 1분 (`@Cron(CronExpression.EVERY_MINUTE)`)
- **메서드**: `DataCollectionProcessor.scheduleCryptoDataCollection()`
- **동작**: 모든 Crypto Asset에 대해 데이터 수집 Job 추가

### Stock 데이터 수집
- **주기**: 매 5분 (`@Cron('*/5 * * * *')`)
- **상태**: 미구현 (주석 처리됨)

## 수집되는 데이터

### Metric 테이블에 저장되는 정보
- `assetId`: 자산 ID
- `price`: 현재 가격
- `volume`: 24시간 거래량 (선택)
- `timestamp`: 데이터 수집 시간
- `timeframe`: 타임프레임 (M15, H1, H4 for Crypto)
- `rawData`: 원본 데이터 (JSON)
  - `exchange`: 거래소 이름
  - `symbol`: 심볼

## API 엔드포인트 예시

### Binance
```bash
# 현재 가격 및 거래량 조회
GET https://api.binance.com/api/v3/ticker/24hr?symbol=BTCUSDT

# 응답 예시
{
  "symbol": "BTCUSDT",
  "lastPrice": "45000.00",
  "volume": "1234.56",
  ...
}
```

### Upbit
```bash
# 현재 가격 및 거래량 조회
GET https://api.upbit.com/v1/ticker?markets=KRW-BTC

# 응답 예시
[{
  "market": "KRW-BTC",
  "trade_price": 45000000,
  "acc_trade_volume_24h": 1234.56,
  ...
}]
```

## 데이터 수집 확인 방법

### 1. Worker 로그 확인
```bash
docker compose -f infra/docker/docker-compose.dev.yml logs -f worker | grep -i "data collection"
```

예상 로그:
- `Scheduling crypto data collection`
- `Processing data collection job for BTC`
- `Processing normalize metric job for BTC`

### 2. 데이터베이스 확인
```sql
-- 최근 수집된 Metric 확인
SELECT * FROM "Metric" 
ORDER BY timestamp DESC 
LIMIT 10;

-- 특정 자산의 Metric 확인
SELECT * FROM "Metric" 
WHERE "assetId" = 'your-asset-id' 
ORDER BY timestamp DESC 
LIMIT 10;

-- Metric 개수 확인
SELECT COUNT(*) FROM "Metric";
```

### 3. Prisma Studio 사용
```bash
# Prisma Studio 접속 (http://localhost:5555)
# Metric 테이블 확인
```

## 문제 해결

### Metric 데이터가 수집되지 않는 경우

1. **Asset 데이터 확인**
   ```sql
   SELECT * FROM "Asset";
   ```
   - Asset이 등록되어 있어야 함
   - exchange가 올바르게 설정되어 있어야 함 (BINANCE 또는 UPBIT)

2. **Worker 실행 확인**
   ```bash
   docker ps | grep worker
   docker compose -f infra/docker/docker-compose.dev.yml logs worker
   ```

3. **스케줄러 실행 확인**
   - 로그에서 "Scheduling crypto data collection" 메시지 확인
   - 매 1분마다 실행되어야 함

4. **API 연결 확인**
   - Binance/Upbit API가 정상 작동하는지 확인
   - 네트워크 연결 확인
   - API Rate Limit 확인

5. **Job 큐 확인**
   ```bash
   # Redis에 접속하여 Job 확인
   redis-cli
   KEYS bull:data-collection:*
   ```

## 주의사항

1. **API Rate Limit**
   - Binance: 분당 요청 제한 있음
   - Upbit: 초당 요청 제한 있음
   - 너무 많은 Asset이 있으면 Rate Limit에 걸릴 수 있음

2. **네트워크 의존성**
   - 외부 API에 의존하므로 네트워크 문제 시 데이터 수집 실패
   - 에러 핸들링 및 재시도 로직 구현됨

3. **데이터 정확성**
   - 실시간 데이터이므로 약간의 지연 가능
   - 거래소 API의 응답에 따라 데이터 형식이 다를 수 있음

## 향후 개선 사항

1. **Stock 데이터 수집 구현**
   - Alpha Vantage API 연동
   - 한국투자증권 API 연동

2. **에러 핸들링 강화**
   - API 실패 시 재시도 로직 개선
   - 알림 기능 추가

3. **데이터 검증**
   - 수집된 데이터의 유효성 검증
   - 이상치 감지 및 필터링

