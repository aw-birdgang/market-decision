# Worker

NestJS (또는 Node.js) 기반 BullMQ 워커

## 기능

- 데이터 수집 (ingest)
- 지표 계산 (compute)
- 시그널 생성 (signal)

## 환경 변수 설정

1. `env.sample` 파일을 `.env`로 복사하세요:
   ```bash
   cp env.sample .env
   ```

2. `.env` 파일에서 필요한 환경 변수를 설정하세요:
   - `DATABASE_URL`: PostgreSQL 연결 문자열
   - `REDIS_HOST`, `REDIS_PORT`: Redis 연결 정보 (BullMQ 사용)
   - API 키: 데이터 수집에 필요한 외부 API 키들

## 실행

```bash
# 개발 모드
pnpm dev

# 프로덕션 빌드
pnpm build
pnpm start:prod
```

