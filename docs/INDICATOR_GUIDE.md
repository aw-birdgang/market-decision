# 지표 조회 가이드

## 사용 가능한 지표 타입

이 프로젝트에서 지원하는 기술적 지표는 다음과 같습니다:

### Crypto (암호화폐) 자산 지표
- **RSI** (Relative Strength Index): 상대강도지수
- **MACD** (Moving Average Convergence Divergence): 이동평균 수렴확산
- **MA** (Moving Average): 이동평균선
- **VOLUME**: 거래량

### Stock (주식) 자산 지표
- **RSI** (Relative Strength Index): 상대강도지수
- **MACD** (Moving Average Convergence Divergence): 이동평균 수렴확산
- **MA** (Moving Average): 이동평균선
- **ATR** (Average True Range): 평균 실제 범위 (변동성 지표)

## 지표 조회 API

### 1. 최신 지표 조회

**엔드포인트**: `GET /api/indicators/latest/{assetId}`

**Query Parameters**:
- `indicatorType`: 지표 타입 (필수)
  - `RSI`: 상대강도지수
  - `MACD`: 이동평균 수렴확산
  - `MA`: 이동평균선
  - `VOLUME`: 거래량 (Crypto만)
  - `ATR`: 평균 실제 범위 (Stock만)
- `timeframe`: 타임프레임 (필수)
  - Crypto: `M15`, `H1`, `H4`
  - Stock: `D1`, `W1`

**예시**:
```bash
# RSI 조회
GET /api/indicators/latest/{assetId}?indicatorType=RSI&timeframe=H1

# MACD 조회
GET /api/indicators/latest/{assetId}?indicatorType=MACD&timeframe=H1

# MA 조회
GET /api/indicators/latest/{assetId}?indicatorType=MA&timeframe=H1

# VOLUME 조회 (Crypto만)
GET /api/indicators/latest/{assetId}?indicatorType=VOLUME&timeframe=H1

# ATR 조회 (Stock만)
GET /api/indicators/latest/{assetId}?indicatorType=ATR&timeframe=D1
```

### 2. 지표 목록 조회

**엔드포인트**: `GET /api/indicators`

**Query Parameters**:
- `assetId`: 자산 ID (필수)
- `indicatorType`: 지표 타입 (선택)
- `timeframe`: 타임프레임 (선택)

**예시**:
```bash
# 모든 지표 조회
GET /api/indicators?assetId={assetId}

# 특정 지표 타입만 조회
GET /api/indicators?assetId={assetId}&indicatorType=RSI

# 특정 타임프레임의 모든 지표 조회
GET /api/indicators?assetId={assetId}&timeframe=H1

# 특정 지표 타입과 타임프레임 조회
GET /api/indicators?assetId={assetId}&indicatorType=MACD&timeframe=H1
```

## 각 지표별 상세 설명

### 1. RSI (Relative Strength Index)

**설명**: 가격의 상승/하락 강도를 측정하는 모멘텀 지표

**값 범위**: 0-100

**해석**:
- **0-30**: 과매도 구간 (매수 고려)
- **30-70**: 중립 구간 (관망)
- **70-100**: 과매수 구간 (매도 고려)

**조회 예시**:
```bash
GET /api/indicators/latest/{assetId}?indicatorType=RSI&timeframe=H1
```

**응답 예시**:
```json
{
  "id": "indicator-uuid",
  "assetId": "asset-uuid",
  "type": "RSI",
  "value": 45.5,
  "timeframe": "H1",
  "calculatedAt": "2024-01-11T04:00:00.000Z"
}
```

---

### 2. MACD (Moving Average Convergence Divergence)

**설명**: 두 이동평균선의 수렴과 확산을 나타내는 추세 추종 지표

**값 범위**: 음수/양수 (0 기준)

**해석**:
- **양수**: 상승 추세 (매수 고려)
- **0 근처**: 중립
- **음수**: 하락 추세 (매도 고려)
- **MACD가 음수에서 양수로 전환**: 추세 변화 신호 (매수 기회)

**조회 예시**:
```bash
GET /api/indicators/latest/{assetId}?indicatorType=MACD&timeframe=H1
```

**응답 예시**:
```json
{
  "id": "indicator-uuid",
  "assetId": "asset-uuid",
  "type": "MACD",
  "value": 0.5,
  "timeframe": "H1",
  "calculatedAt": "2024-01-11T04:00:00.000Z"
}
```

---

### 3. MA (Moving Average)

**설명**: 일정 기간 동안의 평균 가격을 나타내는 추세 지표

**값 범위**: 가격과 유사한 범위

**해석**:
- **현재 가격 > MA**: 상승 추세
- **현재 가격 < MA**: 하락 추세
- **가격이 MA를 상향 돌파**: 상승 신호
- **가격이 MA를 하향 돌파**: 하락 신호

**조회 예시**:
```bash
GET /api/indicators/latest/{assetId}?indicatorType=MA&timeframe=H1
```

**응답 예시**:
```json
{
  "id": "indicator-uuid",
  "assetId": "asset-uuid",
  "type": "MA",
  "value": 50000.5,
  "timeframe": "H1",
  "calculatedAt": "2024-01-11T04:00:00.000Z"
}
```

**참고**: MA 값만으로는 판단하기 어려우므로 현재 가격과 비교해야 합니다. 현재 가격은 `/api/metrics/latest/{assetId}`로 확인할 수 있습니다.

---

### 4. VOLUME (거래량) - Crypto만

**설명**: 거래량 비율을 나타내는 지표 (평균 대비)

**값 범위**: 0 이상 (1이 평균)

**해석**:
- **> 1.2**: 거래량 증가 (추세 강화 신호)
- **0.8-1.2**: 평균 거래량 (중립)
- **< 0.8**: 거래량 감소 (추세 약화 신호)

**조회 예시**:
```bash
GET /api/indicators/latest/{assetId}?indicatorType=VOLUME&timeframe=H1
```

**응답 예시**:
```json
{
  "id": "indicator-uuid",
  "assetId": "asset-uuid",
  "type": "VOLUME",
  "value": 1.5,
  "timeframe": "H1",
  "calculatedAt": "2024-01-11T04:00:00.000Z"
}
```

---

### 5. ATR (Average True Range) - Stock만

**설명**: 가격 변동성을 측정하는 지표

**값 범위**: 0 이상 (가격 대비)

**해석**:
- **높은 ATR**: 변동성 증가 (리스크 증가)
- **낮은 ATR**: 변동성 감소 (안정적)
- **ATR 증가**: 변동성 확대 (주의 필요)
- **ATR 감소**: 변동성 축소 (안정화)

**조회 예시**:
```bash
GET /api/indicators/latest/{assetId}?indicatorType=ATR&timeframe=D1
```

**응답 예시**:
```json
{
  "id": "indicator-uuid",
  "assetId": "asset-uuid",
  "type": "ATR",
  "value": 250.5,
  "timeframe": "D1",
  "calculatedAt": "2024-01-11T04:00:00.000Z"
}
```

## 실전 활용 예시

### 예시 1: Crypto 자산의 모든 지표 확인

```bash
# 1. RSI 확인
GET /api/indicators/latest/{assetId}?indicatorType=RSI&timeframe=H1

# 2. MACD 확인
GET /api/indicators/latest/{assetId}?indicatorType=MACD&timeframe=H1

# 3. MA 확인
GET /api/indicators/latest/{assetId}?indicatorType=MA&timeframe=H1

# 4. VOLUME 확인
GET /api/indicators/latest/{assetId}?indicatorType=VOLUME&timeframe=H1

# 또는 한 번에 모든 지표 조회
GET /api/indicators?assetId={assetId}&timeframe=H1
```

### 예시 2: Stock 자산의 모든 지표 확인

```bash
# 1. RSI 확인
GET /api/indicators/latest/{assetId}?indicatorType=RSI&timeframe=D1

# 2. MACD 확인
GET /api/indicators/latest/{assetId}?indicatorType=MACD&timeframe=D1

# 3. MA 확인
GET /api/indicators/latest/{assetId}?indicatorType=MA&timeframe=D1

# 4. ATR 확인
GET /api/indicators/latest/{assetId}?indicatorType=ATR&timeframe=D1

# 또는 한 번에 모든 지표 조회
GET /api/indicators?assetId={assetId}&timeframe=D1
```

### 예시 3: 멀티 타임프레임 분석

```bash
# Crypto: 15분, 1시간, 4시간 RSI 비교
GET /api/indicators/latest/{assetId}?indicatorType=RSI&timeframe=M15
GET /api/indicators/latest/{assetId}?indicatorType=RSI&timeframe=H1
GET /api/indicators/latest/{assetId}?indicatorType=RSI&timeframe=H4

# Stock: 일봉, 주봉 RSI 비교
GET /api/indicators/latest/{assetId}?indicatorType=RSI&timeframe=D1
GET /api/indicators/latest/{assetId}?indicatorType=RSI&timeframe=W1
```

## 지표 조합 분석 예시

### 매수 신호 확인
```bash
# 1. RSI가 과매도 구간인지 확인
GET /api/indicators/latest/{assetId}?indicatorType=RSI&timeframe=H1
# → value < 30 이면 과매도

# 2. MACD가 양수인지 확인
GET /api/indicators/latest/{assetId}?indicatorType=MACD&timeframe=H1
# → value > 0 이면 상승 추세

# 3. VOLUME이 증가했는지 확인 (Crypto만)
GET /api/indicators/latest/{assetId}?indicatorType=VOLUME&timeframe=H1
# → value > 1.2 이면 거래량 증가
```

### 매도 신호 확인
```bash
# 1. RSI가 과매수 구간인지 확인
GET /api/indicators/latest/{assetId}?indicatorType=RSI&timeframe=H1
# → value > 70 이면 과매수

# 2. MACD가 음수인지 확인
GET /api/indicators/latest/{assetId}?indicatorType=MACD&timeframe=H1
# → value < 0 이면 하락 추세

# 3. ATR이 높은지 확인 (Stock만)
GET /api/indicators/latest/{assetId}?indicatorType=ATR&timeframe=D1
# → 높은 값이면 변동성 증가 (리스크)
```

## Swagger UI에서 확인

1. `http://localhost:3000/api/docs` 접속
2. `indicators` 태그 선택
3. `GET /api/indicators/latest/{assetId}` 엔드포인트 사용
4. `indicatorType`에 원하는 지표 타입 입력:
   - `RSI`
   - `MACD`
   - `MA`
   - `VOLUME` (Crypto만)
   - `ATR` (Stock만)
5. `timeframe` 선택

## 지표별 지원 자산 타입 요약

| 지표 | Crypto | Stock | 설명 |
|------|--------|-------|------|
| RSI | ✅ | ✅ | 상대강도지수 |
| MACD | ✅ | ✅ | 이동평균 수렴확산 |
| MA | ✅ | ✅ | 이동평균선 |
| VOLUME | ✅ | ❌ | 거래량 (Crypto만) |
| ATR | ❌ | ✅ | 평균 실제 범위 (Stock만) |

## 주의사항

1. **지표 값 해석**: 각 지표는 단독으로 사용하기보다는 여러 지표를 종합적으로 분석하는 것이 좋습니다.

2. **타임프레임 고려**: 
   - 단기 타임프레임(M15)은 노이즈가 많을 수 있습니다
   - 장기 타임프레임(H4, D1, W1)이 더 신뢰할 수 있습니다

3. **데이터 부재**: 
   - 지표가 아직 계산되지 않았을 수 있습니다
   - Worker가 실행 중이고 데이터 수집이 완료되어야 합니다

4. **합의도 활용**: 
   - 개별 지표보다는 `/api/consensus` API로 여러 지표의 합의도를 확인하는 것이 더 효과적입니다

## 관련 API

- **합의도 조회**: `GET /api/consensus?assetId={id}&timeframe={timeframe}`
  - 여러 지표의 합의/충돌 여부를 점수로 제공
  
- **시그널 조회**: `GET /api/signals?assetId={id}`
  - 지표를 기반으로 생성된 매매 시그널 확인

- **대시보드**: `GET /api/dashboard?userId={id}&assetType={type}`
  - 종합적인 매매 타이밍 정보 확인

