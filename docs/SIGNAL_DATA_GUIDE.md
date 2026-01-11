# 시그널 데이터 생성 가이드

## 시그널 데이터가 비어있는 이유

`/api/signals` API가 빈 배열을 반환하는 경우, 다음 중 하나의 이유일 수 있습니다:

### 1. 데이터 파이프라인 미완성

시그널 데이터는 다음 순서로 생성됩니다:

```
데이터 수집 (15분 주기)
  ↓
Metric 생성
  ↓
지표 계산 (15-30분 주기)
  ↓
Indicator 생성
  ↓
시그널 평가 (20분 주기)
  ↓
Signal 생성
```

**각 단계가 완료되어야 다음 단계가 실행됩니다.**

### 2. 시그널 생성 조건

시그널은 다음 조건을 만족해야 생성됩니다:

1. **지표 데이터 존재**: 해당 자산의 타임프레임에 대한 지표(RSI, MACD 등)가 있어야 함
2. **Rule Engine 조건 만족**: 지표 값이 특정 조건을 만족해야 함

#### 현재 구현된 시그널 룰:

**과열 신호 (RISK_WARNING)**
- 조건: RSI ≥ 70
- 시그널 레벨: `RISK_WARNING`
- 메시지: "RSI 과열 신호 (RSI: XX.XX)"

**매수 기회 신호 (ENTRY_CONSIDER)**
- 조건: RSI ≤ 30 (BULLISH, strength > 50) AND MACD 양수 (BULLISH)
- 시그널 레벨: `ENTRY_CONSIDER`
- 메시지: "매수 기회 신호 (RSI: XX.XX, MACD: XX.XX)"

**추세 변화 신호 (ENTRY_CONSIDER)**
- 조건: MACD 양수 (BULLISH, strength > 60)
- 시그널 레벨: `ENTRY_CONSIDER`
- 메시지: "추세 변화 신호 (MACD: XX.XX)"

**리스크 경고 신호 (RISK_WARNING)**
- 조건: 약세 지표 2개 이상 AND 평균 strength > 50
- 시그널 레벨: `RISK_WARNING`
- 메시지: "리스크 경고 신호 (약세 지표 N개)"

### 3. 스케줄 확인

시그널 평가는 **매 20분마다** 실행됩니다:
- Cron 표현식: `*/20 * * * *`
- 실행 시간: 00:00, 00:20, 00:40, 01:00, 01:20, ...

## 데이터 확인 방법

### 1. Metric 데이터 확인

```bash
# 특정 자산의 메트릭 확인
GET /api/metrics?assetId={assetId}&timeframe=H1

# 최신 메트릭 확인
GET /api/metrics/latest/{assetId}?timeframe=H1
```

**확인 사항**:
- 메트릭 데이터가 존재하는가?
- 최신 메트릭의 타임스탬프는 언제인가?

### 2. Indicator 데이터 확인

```bash
# 특정 자산의 지표 확인
GET /api/indicators?assetId={assetId}&timeframe=H1

# 최신 지표 확인
GET /api/indicators/latest/{assetId}?indicatorType=RSI&timeframe=H1
```

**확인 사항**:
- 지표 데이터가 존재하는가?
- RSI, MACD 등 필요한 지표가 모두 있는가?
- 지표 값이 시그널 생성 조건을 만족하는가?

### 3. Worker 로그 확인

Worker 로그에서 다음을 확인하세요:

```bash
# 시그널 평가 스케줄 실행 확인
"Scheduling signal evaluation"

# 시그널 평가 Job 처리 확인
"Processing signal evaluation job for asset {assetId}"

# 지표 부족 에러 확인
"No indicators found for asset {assetId}"

# 시그널 생성 성공 확인
"Signal created: {signalId}"
```

### 4. 데이터베이스 직접 확인

```sql
-- 시그널 데이터 확인
SELECT * FROM signal WHERE "assetId" = '{assetId}' ORDER BY timestamp DESC LIMIT 10;

-- 지표 데이터 확인
SELECT * FROM indicator WHERE "assetId" = '{assetId}' ORDER BY "calculatedAt" DESC LIMIT 10;

-- 메트릭 데이터 확인
SELECT * FROM metric WHERE "assetId" = '{assetId}' ORDER BY timestamp DESC LIMIT 10;
```

## 시그널이 생성되지 않는 경우

### Case 1: 지표 데이터가 없는 경우

**증상**: `/api/indicators`가 빈 배열 반환

**해결 방법**:
1. 데이터 수집이 실행되었는지 확인
2. 지표 계산 스케줄러가 실행되었는지 확인
3. Worker 로그에서 에러 확인

### Case 2: 지표 데이터는 있지만 시그널이 생성되지 않는 경우

**증상**: `/api/indicators`는 데이터가 있지만 `/api/signals`는 빈 배열

**원인**:
- 지표 값이 시그널 생성 조건을 만족하지 않음
- 예: RSI가 30-70 사이 (중립 구간)
- 예: MACD가 음수이거나 약한 양수

**해결 방법**:
- 이는 정상적인 동작입니다
- 시그널은 특정 조건을 만족할 때만 생성됩니다
- 지표 값이 조건을 만족하면 자동으로 시그널이 생성됩니다

### Case 3: Worker가 실행되지 않는 경우

**증상**: Worker 로그에 시그널 평가 관련 로그가 없음

**해결 방법**:
1. Worker 서비스가 실행 중인지 확인
2. BullMQ Queue가 정상 작동하는지 확인
3. 스케줄러가 활성화되어 있는지 확인

## 시그널 생성 테스트

시그널이 제대로 생성되는지 테스트하려면:

### 1. 수동으로 시그널 평가 실행

Worker가 실행 중일 때, 데이터베이스에 직접 지표 데이터를 추가하거나, 기존 지표 값이 시그널 생성 조건을 만족하는지 확인합니다.

### 2. 시그널 생성 조건 확인

현재 구현된 룰에 따르면:
- RSI가 70 이상이면 → 과열 신호 생성
- RSI가 30 이하이고 MACD가 양수면 → 매수 기회 신호 생성
- MACD가 강한 양수면 → 추세 변화 신호 생성
- 약세 지표가 2개 이상이면 → 리스크 경고 신호 생성

### 3. 타임프레임 확인

시그널은 각 타임프레임별로 생성됩니다:
- Crypto: M15, H1, H4
- Stock: D1, W1

모든 타임프레임에서 시그널이 생성되는 것은 아니며, 조건을 만족하는 타임프레임에서만 생성됩니다.

## 예상 시그널 생성 시간

데이터 수집부터 시그널 생성까지의 예상 시간:

1. **데이터 수집**: 매 15분 (00:00, 00:15, 00:30, 00:45, ...)
2. **지표 계산**: 매 15-30분 (데이터 수집 후)
3. **시그널 평가**: 매 20분 (00:00, 00:20, 00:40, 01:00, ...)

**최소 대기 시간**: 약 20-30분 (데이터 수집 → 지표 계산 → 시그널 평가)

## 요약

시그널 데이터가 비어있는 경우:

1. ✅ **정상적인 경우**: 지표 값이 시그널 생성 조건을 만족하지 않음
2. ⚠️ **확인이 필요한 경우**: 
   - 지표 데이터가 없음
   - Worker가 실행되지 않음
   - 데이터 파이프라인이 완료되지 않음

**확인 순서**:
1. Metric 데이터 확인
2. Indicator 데이터 확인
3. Worker 로그 확인
4. 시그널 생성 조건 확인

