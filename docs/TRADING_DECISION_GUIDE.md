# 매매 결정 가이드

## 개요

이 프로젝트는 사용자가 **여러 지표를 종합적으로 분석**하여 매수/매도 결정을 내릴 수 있도록 지원하는 플랫폼입니다. 단순히 "매수" 또는 "매도"를 지시하는 것이 아니라, **지표들의 합의/충돌 여부를 시각화**하고 **"지금 행동해야 하는가?"에 대한 판단 힌트**를 제공합니다.

> ⚠️ **중요**: 최종 매매 결정은 항상 사용자 책임입니다.

## 사용 가능한 지표 및 정보

### 1. 📊 대시보드 (Dashboard)

**엔드포인트**: `GET /api/dashboard?userId={userId}&assetType={CRYPTO|STOCK}`

대시보드는 사용자의 관심 자산(Watchlist)을 기준으로 **종합적인 매매 타이밍 정보**를 제공합니다.

#### 제공 정보:
- **합의도 점수 (Consensus Score)**: 0-100 점수
  - 여러 지표가 같은 방향을 보는지 종합 평가
  - 높을수록 지표들이 합의하는 상태
  
- **시그널 레벨 (Signal Level)**:
  - `ENTRY_CONSIDER`: 진입 고려 (매수 신호)
  - `EXIT_CONSIDER`: 청산 고려 (매도 신호)
  - `RISK_WARNING`: 리스크 경고 (주의 필요)
  - `TREND_CHANGE`: 추세 변화 (관찰 필요)

- **최신 시그널 메시지**: 구체적인 신호 설명
  - 예: "RSI가 과매도 구간에 진입했습니다."
  - 예: "매수 기회 신호 (RSI: 30.5, MACD: 0.5)"

- **매매 타이밍 상태**:
  - `ENTRY_CONSIDER`: 진입 고려
  - `WAIT`: 관망
  - `RISK_WARNING`: 리스크 주의
  - `UNKNOWN`: 정보 없음

#### 활용 방법:
```bash
# Crypto 자산 대시보드 조회
GET /api/dashboard?userId=user-uuid&assetType=CRYPTO

# Stock 자산 대시보드 조회
GET /api/dashboard?userId=user-uuid&assetType=STOCK
```

**결정 기준**:
- 합의도 점수가 71-100이고 `ENTRY_CONSIDER` 시그널이 있으면 → 매수 고려
- 합의도 점수가 0-30이고 `RISK_WARNING` 시그널이 있으면 → 매도 고려
- 합의도 점수가 31-70이면 → 관망

---

### 2. 🎯 합의도 (Consensus)

**엔드포인트**: `GET /api/consensus?assetId={assetId}&timeframe={timeframe}`

여러 지표(RSI, MACD, MA 등)의 방향성을 종합하여 **합의도 점수**를 제공합니다.

#### 제공 정보:
- **합의도 점수**: 0-100
  - **0-30**: 지표들이 서로 충돌 (매매 신중)
  - **31-70**: 지표들이 중립적 (관망)
  - **71-100**: 지표들이 합의 (매매 고려)

- **지표별 방향성 정보**:
  ```json
  {
    "RSI": {
      "indicatorType": "RSI",
      "value": 45.5,
      "direction": "BULLISH",
      "strength": 75
    },
    "MACD": {
      "indicatorType": "MACD",
      "value": 0.5,
      "direction": "BULLISH",
      "strength": 60
    }
  }
  ```

- **충돌 정보**: 지표들 간의 충돌 여부

#### 활용 방법:
```bash
# 특정 자산의 합의도 조회
GET /api/consensus?assetId=asset-uuid&timeframe=H1
```

**결정 기준**:
- 합의도 점수 71-100 + 대부분의 지표가 `BULLISH` → 매수 고려
- 합의도 점수 0-30 + 지표들이 충돌 → 매매 신중
- 합의도 점수 31-70 → 관망

---

### 3. 📈 시그널 (Signal)

**엔드포인트**: 
- `GET /api/signals?assetId={assetId}&level={level}`
- `GET /api/signals/timeline/{assetId}`

지표를 기반으로 생성된 **매매 시그널**을 제공합니다.

#### 시그널 타입:
- `OPPORTUNITY`: 매수 기회
- `OVERHEAT`: 과열 신호
- `TREND_CHANGE`: 추세 변화
- `RISK_WARNING`: 리스크 경고

#### 시그널 레벨:
- `ENTRY_CONSIDER`: 진입 고려 (매수 신호)
- `EXIT_CONSIDER`: 청산 고려 (매도 신호)
- `RISK_WARNING`: 리스크 경고 (주의 필요)
- `TREND_CHANGE`: 추세 변화 (관찰 필요)

#### 제공 정보:
- 시그널 메시지: 구체적인 신호 설명
- 관련 지표 정보: 시그널 생성에 사용된 지표 값
- 시그널 발생 시간

#### 활용 방법:
```bash
# 특정 자산의 시그널 조회
GET /api/signals?assetId=asset-uuid&level=ENTRY_CONSIDER

# 시그널 타임라인 조회 (최신순)
GET /api/signals/timeline/asset-uuid?limit=50
```

**결정 기준**:
- `ENTRY_CONSIDER` 시그널 + 합의도 점수 높음 → 매수 고려
- `EXIT_CONSIDER` 또는 `RISK_WARNING` 시그널 → 매도 고려
- 시그널 타임라인에서 추세 변화 확인

---

### 4. 📊 개별 지표 (Indicator)

**엔드포인트**: 
- `GET /api/indicators?assetId={assetId}&indicatorType={type}&timeframe={timeframe}`
- `GET /api/indicators/latest/{assetId}?indicatorType={type}&timeframe={timeframe}`

개별 기술적 지표의 값을 조회할 수 있습니다.

#### 사용 가능한 지표:

**Crypto 자산**:
- **RSI (Relative Strength Index)**: 0-100
  - 70 이상: 과매수 (매도 고려)
  - 30 이하: 과매도 (매수 고려)
  - 30-70: 중립

- **MACD (Moving Average Convergence Divergence)**
  - 양수: 상승 추세 (매수 고려)
  - 음수: 하락 추세 (매도 고려)

- **MA (Moving Average)**: 이동평균선
  - 현재 가격이 MA 위: 상승 추세
  - 현재 가격이 MA 아래: 하락 추세

- **VOLUME**: 거래량
  - 거래량 증가: 추세 강화 신호

**Stock 자산**:
- **RSI**: Crypto와 동일
- **MACD**: Crypto와 동일
- **MA**: Crypto와 동일
- **ATR (Average True Range)**: 변동성 지표
  - 높은 ATR: 변동성 증가 (리스크 증가)

#### 활용 방법:
```bash
# 특정 지표 조회
GET /api/indicators?assetId=asset-uuid&indicatorType=RSI&timeframe=H1

# 최신 지표 값 조회
GET /api/indicators/latest/asset-uuid?indicatorType=RSI&timeframe=H1
```

**결정 기준**:
- RSI < 30 + MACD 양수 → 매수 고려
- RSI > 70 → 매도 고려
- 여러 지표를 종합적으로 판단

---

### 5. 💰 메트릭 (Metric)

**엔드포인트**: 
- `GET /api/metrics?assetId={assetId}&timeframe={timeframe}`
- `GET /api/metrics/latest/{assetId}?timeframe={timeframe}`

가격 및 거래량 데이터를 조회할 수 있습니다.

#### 제공 정보:
- **가격 (Price)**: 현재 가격
- **거래량 (Volume)**: 거래량
- **원본 데이터 (Raw Data)**: OHLC 데이터
  - Open, High, Low, Close

#### 활용 방법:
```bash
# 메트릭 목록 조회
GET /api/metrics?assetId=asset-uuid&timeframe=H1

# 최신 메트릭 조회
GET /api/metrics/latest/asset-uuid?timeframe=H1
```

**결정 기준**:
- 가격 추세와 지표를 함께 분석
- 거래량 증가 + 가격 상승 → 상승 추세 강화
- 거래량 감소 + 가격 하락 → 하락 추세 강화

---

## 멀티 타임프레임 분석

### Crypto 자산
- **M15 (15분)**: 단기 추세
- **H1 (1시간)**: 중기 추세
- **H4 (4시간)**: 장기 추세

### Stock 자산
- **D1 (1일)**: 일봉 추세
- **W1 (1주)**: 주봉 추세

### 활용 방법:
여러 타임프레임의 지표를 함께 확인하여 **추세의 일관성**을 확인합니다.

- 모든 타임프레임에서 상승 신호 → 강한 상승 추세
- 타임프레임 간 신호 충돌 → 추세 전환 가능성

---

## 매매 결정 프로세스

### 1단계: 대시보드 확인
```
GET /api/dashboard?userId={userId}&assetType=CRYPTO
```
- 관심 자산의 종합 상태 확인
- 합의도 점수와 시그널 레벨 확인

### 2단계: 합의도 상세 분석
```
GET /api/consensus?assetId={assetId}&timeframe=H1
```
- 지표별 방향성 확인
- 충돌 여부 확인

### 3단계: 시그널 타임라인 확인
```
GET /api/signals/timeline/{assetId}?limit=20
```
- 최근 시그널 변화 추이 확인
- 추세 변화 신호 확인

### 4단계: 개별 지표 확인 (필요시)
```
GET /api/indicators?assetId={assetId}&indicatorType=RSI&timeframe=H1
GET /api/indicators?assetId={assetId}&indicatorType=MACD&timeframe=H1
```
- 특정 지표의 상세 값 확인
- 여러 타임프레임 비교

### 5단계: 메트릭 확인 (필요시)
```
GET /api/metrics/latest/{assetId}?timeframe=H1
```
- 현재 가격 및 거래량 확인

### 6단계: 종합 판단
- 모든 정보를 종합하여 매매 결정
- **최종 결정은 사용자 책임**

---

## 매매 결정 예시

### 매수 고려 시나리오
1. **대시보드**: 합의도 점수 75, 시그널 레벨 `ENTRY_CONSIDER`
2. **합의도**: RSI, MACD 모두 `BULLISH`, 합의도 점수 80
3. **시그널**: "매수 기회 신호 (RSI: 30.5, MACD: 0.5)"
4. **지표**: RSI 30.5 (과매도), MACD 양수
5. **결정**: 매수 고려 ✅

### 매도 고려 시나리오
1. **대시보드**: 합의도 점수 25, 시그널 레벨 `RISK_WARNING`
2. **합의도**: 지표들이 충돌, 합의도 점수 20
3. **시그널**: "RSI 과열 신호 (RSI: 75.2)"
4. **지표**: RSI 75.2 (과매수)
5. **결정**: 매도 고려 또는 관망 ⚠️

### 관망 시나리오
1. **대시보드**: 합의도 점수 55, 시그널 레벨 없음
2. **합의도**: 지표들이 중립적, 합의도 점수 50
3. **시그널**: 최근 시그널 없음
4. **결정**: 관망 ⏸️

---

## 주의사항

1. **단일 지표에 의존하지 마세요**
   - 여러 지표를 종합적으로 분석하세요
   - 합의도 점수를 우선적으로 확인하세요

2. **타임프레임을 고려하세요**
   - 단기 타임프레임만 보지 말고 장기 추세도 확인하세요
   - 여러 타임프레임의 신호가 일치할 때 신뢰도가 높습니다

3. **시그널 타임라인을 확인하세요**
   - 최근 시그널의 변화 추이를 확인하세요
   - 추세 변화 신호에 주의하세요

4. **리스크 관리**
   - `RISK_WARNING` 시그널이 있으면 신중하게 판단하세요
   - 합의도 점수가 낮으면 (0-30) 매매를 보류하세요

5. **최종 결정은 사용자 책임**
   - 이 플랫폼은 판단 힌트를 제공할 뿐입니다
   - 최종 매매 결정은 사용자가 책임져야 합니다

---

## API 엔드포인트 요약

| 엔드포인트 | 용도 | 주요 정보 |
|-----------|------|----------|
| `GET /api/dashboard` | 종합 대시보드 | 합의도 점수, 시그널 레벨, 매매 타이밍 상태 |
| `GET /api/consensus` | 합의도 상세 | 합의도 점수, 지표별 방향성, 충돌 정보 |
| `GET /api/signals` | 시그널 조회 | 시그널 타입, 레벨, 메시지 |
| `GET /api/signals/timeline` | 시그널 타임라인 | 최신 시그널 목록 (시간순) |
| `GET /api/indicators` | 개별 지표 | RSI, MACD, MA 등 지표 값 |
| `GET /api/metrics` | 가격/거래량 | 현재 가격, 거래량, OHLC 데이터 |

---

## 결론

이 프로젝트는 사용자가 **여러 지표를 종합적으로 분석**하여 매매 결정을 내릴 수 있도록 지원합니다. 

**핵심 기능**:
1. ✅ 합의도 점수로 지표들의 합의/충돌 여부 확인
2. ✅ 시그널 레벨로 매매 타이밍 힌트 제공
3. ✅ 멀티 타임프레임 분석 지원
4. ✅ 시그널 타임라인으로 추세 변화 추적

**결정 프로세스**:
1. 대시보드로 종합 상태 확인
2. 합의도로 지표 분석
3. 시그널로 매매 타이밍 확인
4. 필요시 개별 지표 및 메트릭 확인
5. 종합 판단 후 결정

> 💡 **Tip**: 합의도 점수와 시그널 레벨을 함께 확인하면 더 정확한 판단이 가능합니다!

