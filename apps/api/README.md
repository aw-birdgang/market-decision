# API

NestJS 기반 BFF/API 서버 (REST/GraphQL)

## 기술 스택

- NestJS
- TypeScript
- GraphQL (선택)
- REST API

## 환경 변수 설정

1. `env.sample` 파일을 `.env`로 복사하세요:
   ```bash
   cp env.sample .env
   ```

2. `.env` 파일에서 필요한 환경 변수를 설정하세요:
   - `DATABASE_URL`: PostgreSQL 연결 문자열
   - `REDIS_HOST`, `REDIS_PORT`: Redis 연결 정보
   - `PORT`: 서버 포트 (기본값: 3000)
   - `CORS_ORIGIN`: CORS 허용 도메인

## 실행

```bash
# 개발 모드
pnpm dev

# 프로덕션 빌드
pnpm build
pnpm start:prod
```

API 서버는 `http://localhost:3000/api`에서 실행됩니다.
Swagger 문서는 `http://localhost:3000/api/docs`에서 확인할 수 있습니다.

