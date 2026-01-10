# Market Decision Platform

Crypto & Stock Market Decision Support Platform

## 프로젝트 개요

코인과 주식 시장 지표를 구조화하여 사용자가 매매 타이밍을 판단할 수 있도록 지원하는 플랫폼입니다.

## 기술 스택

### Backend
- **NestJS**: API 서버 프레임워크
- **Prisma**: ORM 및 데이터베이스 관리
- **PostgreSQL**: 메인 데이터베이스
- **Redis**: 캐시 및 큐 (BullMQ)
- **BullMQ**: 작업 큐 관리
- **TypeScript**: 타입 안정성

### Frontend
- **Next.js**: 사용자용 웹 프레임워크 (SSR/SSG)
- **Tailwind CSS**: 스타일링
- **Recharts**: 차트 라이브러리
- **SWR**: 데이터 페칭

## 프로젝트 구조

```
market-decision/
├── apps/
│   ├── api/          # NestJS API 서버
│   ├── worker/       # BullMQ Worker 서비스
│   └── web/          # Next.js 사용자용 대시보드
├── packages/
│   ├── core/         # Domain 엔티티 및 Ports
│   ├── data/         # Prisma schema 및 mappers
│   ├── sources/      # 외부 데이터 소스 어댑터
│   ├── indicators/   # 지표 계산 엔진
│   ├── signals/      # 룰 엔진 및 합의도 계산
│   ├── ui/           # 공용 UI 컴포넌트
│   └── utils/        # 공용 유틸리티
└── infra/
    └── docker/       # Docker Compose 설정
```

## 시작하기

### 사전 요구사항

- Node.js 18+
- pnpm
- Docker & Docker Compose
- PostgreSQL
- Redis

### 설치

```bash
# 의존성 설치
pnpm install

# Docker Compose로 PostgreSQL, Redis 실행
cd infra/docker
docker-compose up -d

# Prisma 마이그레이션 실행
cd ../../packages/data
pnpm prisma:migrate
pnpm prisma:generate
```

### 개발 서버 실행

```bash
# API 서버
cd apps/api
pnpm dev

# Worker 서비스
cd apps/worker
pnpm dev

# 사용자용 대시보드
cd apps/web
pnpm dev
```

## API 문서

API 서버 실행 후 다음 URL에서 Swagger 문서를 확인할 수 있습니다:

- Swagger UI: http://localhost:3000/api/docs

## 주요 기능

1. **데이터 수집**: 외부 API에서 Crypto 및 Stock 데이터 수집
2. **지표 계산**: RSI, MACD, MA, ATR 등 기술적 분석 지표 계산
3. **시그널 판정**: 룰 엔진 기반 시그널 생성
4. **합의도 계산**: 여러 지표의 방향성을 종합한 합의도 점수 계산
5. **대시보드**: 자산군별 대시보드 및 상세 페이지

## 개발 가이드

### Clean Architecture

프로젝트는 Clean Architecture 원칙을 따릅니다:

- **Domain Layer**: 비즈니스 로직 및 엔티티 (packages/core)
- **Application Layer**: UseCase (apps/api/src/features/*/application)
- **Infrastructure Layer**: Repository 구현 (apps/api/src/features/*/infrastructure)
- **Presentation Layer**: Controller 및 DTO (apps/api/src/features/*/presentation)

### 테스트

```bash
# API 테스트 실행
cd apps/api
pnpm test
```

## 라이선스

Private
