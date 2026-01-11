# 지표 데이터 생성 가이드

## 개요

지표(Indicator) 데이터는 다음과 같은 파이프라인을 통해 생성됩니다:

```
외부 API (Binance, Upbit 등)
  ↓
데이터 수집 (Data Collection)
  ↓
Metric 저장 (가격, 거래량 등 원시 데이터)
  ↓
지표 계산 (Indicator Calculation)
  ↓
Indicator 저장 (RSI, MACD, MA 등)
```

## 현재 상태

### ✅ 구현 완료된 부분
1. **데이터 수집 (Data Collection)**
   - `apps/worker/src/features/data-collection/`
   - Crypto 데이터 수집: 매 1분마다 실행 (`@Cron(CronExpression.EVERY_MINUTE)`)
   - Stock 데이터 수집: 매 5분마다 실행 (스케줄만 설정됨)

2. **지표 계산 로직 (Indicator Calculation)**
   - `apps/worker/src/features/indicator-calculation/`
   - RSI, MACD, MA, VOLUME, ATR 계산기 구현 완료
   - UseCase: `CalculateIndicatorsUseCase` 구현 완료

### ❌ 미완성 부분
**지표 계산 스케줄러가 주석 처리되어 있음**
- `IndicatorCalculationProcessor`의 `scheduleCryptoIndicatorCalculation()`와 `scheduleStockIndicatorCalculation()` 메서드가 실제 구현되지 않음
- AssetRepository를 주입받아 자산 목록을 조회하고 각 자산에 대해 지표 계산 Job을 추가해야 함

## 지표 데이터 생성 방법

### 방법 1: 스케줄러 완성 (권장)

`apps/worker/src/features/indicator-calculation/processors/indicator-calculation.processor.ts` 파일을 수정하여 스케줄러를 완성합니다.

```typescript
import { AssetRepository } from '@market-decision/core';
import { ASSET_REPOSITORY_TOKEN } from '@infrastructure/repositories/repository.tokens';

@Processor('indicator-calculation')
export class IndicatorCalculationProcessor extends WorkerHost {
  constructor(
    private calculateIndicatorsUseCase: CalculateIndicatorsUseCase,
    @Inject(ASSET_REPOSITORY_TOKEN) private assetRepository: AssetRepository,
    @InjectQueue('indicator-calculation') private indicatorQueue: Queue,
  ) {
    super();
  }

  /**
   * Crypto 지표 계산 스케줄 (매 5분)
   */
  @Cron('*/5 * * * *')
  async scheduleCryptoIndicatorCalculation(): Promise<void> {
    logger.info('Scheduling crypto indicator calculation');
    
    const cryptoAssets = await this.assetRepository.findByAssetType(AssetType.CRYPTO);
    const timeframes = [Timeframe.M15, Timeframe.H1, Timeframe.H4];
    
    for (const asset of cryptoAssets) {
      for (const timeframe of timeframes) {
        await this.indicatorQueue.add('calculate-indicators', {
          assetId: asset.id,
          assetType: AssetType.CRYPTO,
          timeframe,
        });
      }
    }
  }

  /**
   * Stock 지표 계산 스케줄 (매 15분)
   */
  @Cron('*/15 * * * *')
  async scheduleStockIndicatorCalculation(): Promise<void> {
    logger.info('Scheduling stock indicator calculation');
    
    const stockAssets = await this.assetRepository.findByAssetType(AssetType.STOCK);
    const timeframes = [Timeframe.D1, Timeframe.W1];
    
    for (const stock of stockAssets) {
      for (const timeframe of timeframes) {
        await this.indicatorQueue.add('calculate-indicators', {
          assetId: stock.id,
          assetType: AssetType.STOCK,
          timeframe,
        });
      }
    }
  }
}
```

### 방법 2: 수동으로 지표 계산 Job 추가

Redis/BullMQ 큐에 직접 Job을 추가하여 수동으로 지표를 계산할 수 있습니다.

#### Redis CLI 사용
```bash
# Redis에 접속
redis-cli

# Job 추가 예시
LPUSH bull:indicator-calculation:wait {"name":"calculate-indicators","data":{"assetId":"your-asset-id","assetType":"CRYPTO","timeframe":"H1"}}
```

#### API 엔드포인트 추가 (개발용)

`apps/api/src/features/indicator/`에 개발용 엔드포인트를 추가할 수 있습니다:

```typescript
@Post('calculate')
async calculateIndicators(
  @Body() dto: { assetId: string; assetType: AssetType; timeframe: Timeframe }
) {
  // Worker의 큐에 Job 추가
  await this.indicatorQueue.add('calculate-indicators', dto);
  return { message: 'Indicator calculation job added' };
}
```

### 방법 3: 데이터베이스 직접 확인

현재 Metric 데이터가 있는지 확인:

```sql
-- Metric 데이터 확인
SELECT COUNT(*) FROM "Metric";

-- 특정 자산의 Metric 확인
SELECT * FROM "Metric" WHERE "assetId" = 'your-asset-id' ORDER BY timestamp DESC LIMIT 10;

-- Indicator 데이터 확인
SELECT COUNT(*) FROM "Indicator";

-- 특정 자산의 Indicator 확인
SELECT * FROM "Indicator" WHERE "assetId" = 'your-asset-id' ORDER BY "calculatedAt" DESC LIMIT 10;
```

## 데이터 생성 순서

지표 데이터를 생성하려면 다음 순서로 진행되어야 합니다:

1. **자산(Asset) 등록**
   ```sql
   INSERT INTO "Asset" (id, symbol, name, "assetType", exchange)
   VALUES ('uuid', 'BTC', 'Bitcoin', 'CRYPTO', 'BINANCE');
   ```

2. **데이터 수집 실행** (자동 또는 수동)
   - Worker가 실행 중이면 자동으로 매 1분마다 Crypto 데이터 수집
   - Metric 테이블에 데이터가 저장됨

3. **지표 계산 실행** (현재 미구현)
   - Metric 데이터를 기반으로 지표 계산
   - Indicator 테이블에 데이터가 저장됨

## 문제 해결 체크리스트

지표 데이터가 없는 경우 다음을 확인하세요:

- [ ] Worker 서비스가 실행 중인가?
  ```bash
  # Worker 실행 확인
  cd apps/worker
  pnpm dev
  ```

- [ ] Redis가 실행 중인가?
  ```bash
  redis-cli ping
  # PONG 응답이 나와야 함
  ```

- [ ] Asset 데이터가 있는가?
  ```sql
  SELECT * FROM "Asset";
  ```

- [ ] Metric 데이터가 있는가?
  ```sql
  SELECT * FROM "Metric" LIMIT 10;
  ```

- [ ] Indicator 계산 스케줄러가 실행되는가?
  - Worker 로그에서 "Scheduling crypto indicator calculation" 메시지 확인

- [ ] BullMQ 큐에 Job이 추가되는가?
  ```bash
  redis-cli
  KEYS bull:indicator-calculation:*
  ```

## 다음 단계

1. **즉시 해결**: `IndicatorCalculationProcessor`의 스케줄러 메서드를 완성
2. **테스트**: 수동으로 Job을 추가하여 지표 계산이 정상 작동하는지 확인
3. **모니터링**: Worker 로그를 확인하여 지표 계산이 정상적으로 실행되는지 모니터링

