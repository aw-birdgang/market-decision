# 프로젝트 생성 가이드

이 문서는 Market Decision monorepo 프로젝트의 생성 과정과 구조에 대해 설명합니다.

## 목차

1. [프로젝트 개요](#프로젝트-개요)
2. [디렉토리 구조](#디렉토리-구조)
3. [설정 파일 설명](#설정-파일-설명)
4. [패키지 구조](#패키지-구조)
5. [개발 워크플로우](#개발-워크플로우)
6. [다음 단계](#다음-단계)

## 프로젝트 개요

Market Decision은 암호화폐 거래 시그널 및 분석 플랫폼을 위한 pnpm 기반 monorepo 프로젝트입니다.

### 주요 특징

- **Monorepo 구조**: 여러 애플리케이션과 패키지를 하나의 저장소에서 관리
- **pnpm 워크스페이스**: 효율적인 의존성 관리 및 패키지 간 참조
- **TypeScript**: 타입 안정성 보장
- **모듈화된 아키텍처**: 도메인별로 명확히 분리된 패키지 구조

## 디렉토리 구조

```
market-decision/
├── .github/
│   └── workflows/
│       └── ci.yml                    # CI/CD 워크플로우
│
├── apps/                             # 애플리케이션들
│   ├── api/                         # NestJS BFF/API (REST/GraphQL)
│   ├── worker/                      # NestJS(or node) BullMQ workers
│   ├── web/                         # Next.js 대시보드
│   ├── mobile/                      # React Native 앱 (선택)
│   └── docs/                        # 문서 사이트 (선택)
│
├── packages/                         # 공유 패키지들
│   ├── core/                        # 도메인(엔티티/룰/타입) - 프레임워크 무관
│   ├── data/                        # 데이터 모델/DTO/스키마(Prisma types 등)
│   ├── sources/                     # 수집 어댑터 모음 (binance, upbit, coinglass, onchain 등)
│   ├── indicators/                  # RSI/MACD/MA 등 계산 라이브러리(ta engine)
│   ├── signals/                     # 룰 엔진(합의도/스코어링/시그널 판정)
│   ├── notify/                      # Slack/Telegram/FCM 등 알림 어댑터
│   ├── ui/                          # 공용 UI 컴포넌트(웹)
│   ├── config/                      # eslint/tsconfig/prettier 공유 설정
│   └── utils/                       # 공용 유틸(시간, 재시도, rate-limit, logger)
│
├── infra/                           # 인프라 설정
│   ├── docker/                      # docker compose, local deps (redis, postgres)
│   └── terraform/                   # IaC (선택)
│
├── scripts/                         # 개발용 스크립트
│   └── setup.sh                     # 프로젝트 초기 설정 스크립트
│
├── pnpm-workspace.yaml              # pnpm 워크스페이스 설정
├── package.json                     # 루트 package.json
├── tsconfig.base.json               # 공유 TypeScript 설정
├── .npmrc                           # pnpm 설정
├── .gitignore                       # Git 무시 파일
├── README.md                        # 프로젝트 README
└── PROJECT_SETUP.md                 # 이 문서
```

## 설정 파일 설명

### 루트 설정 파일

#### `pnpm-workspace.yaml`

pnpm 워크스페이스 설정 파일로, 어떤 디렉토리가 패키지로 인식될지 정의합니다.

```yaml
packages:
  - 'apps/*'
  - 'packages/*'
```

#### `package.json`

루트 package.json은 전체 프로젝트의 메타데이터와 공통 스크립트를 정의합니다.

주요 스크립트:
- `pnpm dev`: 모든 앱의 개발 모드 실행
- `pnpm build`: 모든 패키지 빌드
- `pnpm test`: 모든 테스트 실행
- `pnpm lint`: 린트 검사
- `pnpm type-check`: 타입 체크

#### `tsconfig.base.json`

공유 TypeScript 설정 파일입니다. 모든 패키지의 `tsconfig.json`이 이를 확장합니다.

주요 설정:
- 경로 별칭 (path aliases) 정의
- 공통 컴파일러 옵션
- 프로젝트 참조 설정

#### `.npmrc`

pnpm 설정 파일입니다.

주요 설정:
- `shamefully-hoist=true`: 호이스팅 활성화
- `strict-peer-dependencies=false`: peer dependency 검사 완화
- `auto-install-peers=true`: peer dependency 자동 설치

#### `.gitignore`

Git에서 무시할 파일과 디렉토리를 정의합니다.

무시 항목:
- `node_modules/`
- `dist/`, `build/`
- `.env` 파일들
- IDE 설정 파일들
- 로그 파일들

## 패키지 구조

### Apps

애플리케이션들은 `apps/` 디렉토리에 위치하며, 각각 독립적으로 실행 가능한 서비스입니다.

#### `apps/api`

NestJS 기반 BFF/API 서버입니다.

- REST API 또는 GraphQL 엔드포인트 제공
- 다른 패키지들을 의존성으로 사용
- 비즈니스 로직은 `packages/`의 패키지들에 위임

#### `apps/worker`

BullMQ 기반 워커 서비스입니다.

- 데이터 수집 (ingest)
- 지표 계산 (compute)
- 시그널 생성 (signal)

#### `apps/web`

Next.js 기반 대시보드 웹 애플리케이션입니다.

- 사용자 인터페이스 제공
- `@market-decision/ui` 패키지의 컴포넌트 사용
- API와 통신

#### `apps/mobile`

React Native 기반 모바일 애플리케이션입니다. (선택 사항)

#### `apps/docs`

문서 사이트입니다. (선택 사항)

- Next.js/Nextra/Docusaurus 사용 가능

### Packages

공유 패키지들은 `packages/` 디렉토리에 위치하며, 여러 앱에서 재사용됩니다.

#### `packages/core`

도메인 엔티티, 비즈니스 룰, 타입 정의를 포함합니다.

- 프레임워크에 종속되지 않는 순수한 도메인 로직
- 다른 모든 패키지의 기반이 되는 핵심 패키지

구조:
```
core/
├── src/
│   ├── types.ts          # 타입 정의
│   ├── entities.ts       # 도메인 엔티티
│   ├── rules.ts          # 비즈니스 룰
│   └── index.ts          # 공개 API
└── package.json
```

#### `packages/data`

데이터 모델, DTO, 스키마를 정의합니다.

- Prisma 스키마 및 생성된 타입
- Validation 스키마 (Zod, Joi 등)
- DTO 정의

구조:
```
data/
├── src/
│   ├── dto.ts            # Data Transfer Objects
│   ├── schemas.ts        # Validation schemas
│   └── index.ts
├── prisma/
│   └── schema.prisma     # Prisma 스키마 (추가 예정)
└── package.json
```

#### `packages/sources`

데이터 수집 어댑터 모음입니다.

- Binance, Upbit, Coinglass, Onchain 등의 어댑터
- 각 소스별로 독립적인 모듈로 구현
- 통일된 인터페이스 제공

구조:
```
sources/
├── src/
│   ├── binance.ts        # Binance 어댑터
│   ├── upbit.ts          # Upbit 어댑터
│   ├── coinglass.ts      # Coinglass 어댑터
│   ├── onchain.ts        # Onchain 어댑터
│   └── index.ts
└── package.json
```

#### `packages/indicators`

기술적 분석 지표 계산 라이브러리입니다.

- RSI, MACD, MA 등의 지표 계산
- 순수 함수로 구현하여 테스트 용이

구조:
```
indicators/
├── src/
│   ├── rsi.ts            # RSI 계산
│   ├── macd.ts           # MACD 계산
│   ├── ma.ts             # Moving Average 계산
│   └── index.ts
└── package.json
```

#### `packages/signals`

룰 엔진 및 시그널 판정 시스템입니다.

- 합의도 계산
- 스코어링
- 시그널 판정

구조:
```
signals/
├── src/
│   ├── engine.ts         # 룰 엔진
│   ├── scoring.ts        # 합의도 스코어링
│   ├── evaluation.ts     # 시그널 판정
│   └── index.ts
└── package.json
```

#### `packages/notify`

알림 어댑터 모음입니다.

- Slack, Telegram, FCM 등의 알림 채널 지원
- 통일된 알림 인터페이스 제공

구조:
```
notify/
├── src/
│   ├── slack.ts          # Slack 어댑터
│   ├── telegram.ts       # Telegram 어댑터
│   ├── fcm.ts            # FCM 어댑터
│   └── index.ts
└── package.json
```

#### `packages/ui`

공용 UI 컴포넌트 라이브러리입니다.

- 웹 애플리케이션에서 공유하는 React 컴포넌트
- `apps/web`에서 사용

구조:
```
ui/
├── src/
│   ├── components.ts     # UI 컴포넌트
│   └── index.ts
└── package.json
```

#### `packages/config`

공유 설정 파일들입니다.

- ESLint 설정
- Prettier 설정
- TypeScript 설정 (base는 루트에 위치)

구조:
```
config/
├── eslint.base.js        # ESLint 공유 설정
├── prettier.config.js    # Prettier 설정
└── package.json
```

#### `packages/utils`

공용 유틸리티 함수들입니다.

- 시간 처리
- 재시도 로직
- Rate limiting
- 로거

구조:
```
utils/
├── src/
│   ├── time.ts           # 시간 유틸리티
│   ├── retry.ts          # 재시도 로직
│   ├── rate-limit.ts     # Rate limiting
│   ├── logger.ts         # 로거
│   └── index.ts
└── package.json
```

## 개발 워크플로우

### 1. 프로젝트 초기 설정

```bash
# 저장소 클론
git clone <repository-url>
cd market-decision

# 의존성 설치
pnpm install

# Docker 서비스 시작 (선택)
cd infra/docker
docker-compose up -d
cd ../..
```

또는 자동 설정 스크립트 사용:

```bash
./scripts/setup.sh
```

### 2. 개발 모드 실행

```bash
# 모든 앱 개발 모드 실행
pnpm dev

# 특정 앱만 실행
pnpm --filter @market-decision/api dev
pnpm --filter @market-decision/web dev
pnpm --filter @market-decision/worker dev
```

### 3. 패키지 간 의존성 추가

패키지 간 의존성을 추가할 때는 `workspace:*` 프로토콜을 사용합니다.

예시 (`packages/sources/package.json`):
```json
{
  "dependencies": {
    "@market-decision/core": "workspace:*",
    "@market-decision/utils": "workspace:*"
  }
}
```

### 4. 빌드

```bash
# 모든 패키지 빌드
pnpm build

# 특정 패키지만 빌드
pnpm --filter @market-decision/core build
pnpm --filter @market-decision/api build
```

### 5. 테스트

```bash
# 모든 테스트 실행
pnpm test

# 특정 패키지 테스트
pnpm --filter @market-decision/core test
```

### 6. 린트 및 타입 체크

```bash
# 린트 검사
pnpm lint

# 타입 체크
pnpm type-check
```

## 패키지 생성 가이드

### 새 패키지 추가하기

1. **디렉토리 생성**
   ```bash
   mkdir -p packages/new-package/src
   ```

2. **package.json 생성**
   ```json
   {
     "name": "@market-decision/new-package",
     "version": "0.1.0",
     "private": true,
     "description": "패키지 설명",
     "main": "./dist/index.js",
     "types": "./dist/index.d.ts",
     "scripts": {
       "build": "tsc",
       "dev": "tsc --watch",
       "clean": "rm -rf dist",
       "lint": "eslint \"src/**/*.ts\"",
       "type-check": "tsc --noEmit"
     },
     "dependencies": {},
     "devDependencies": {}
   }
   ```

3. **tsconfig.json 생성**
   ```json
   {
     "extends": "../../tsconfig.base.json",
     "compilerOptions": {
       "outDir": "./dist",
       "rootDir": "./src"
     },
     "include": ["src/**/*"],
     "exclude": ["node_modules", "dist", "**/*.spec.ts", "**/*.test.ts"]
   }
   ```

4. **루트 tsconfig.base.json에 경로 추가**
   ```json
   {
     "compilerOptions": {
       "paths": {
         "@market-decision/new-package": ["./packages/new-package/src"],
         "@market-decision/new-package/*": ["./packages/new-package/src/*"]
       }
     }
   }
   ```

5. **의존성 설치**
   ```bash
   pnpm install
   ```

### 새 앱 추가하기

1. **디렉토리 생성**
   ```bash
   mkdir -p apps/new-app/src
   ```

2. **프레임워크별 초기화**
   - NestJS: `nest new` 명령어 사용
   - Next.js: `create-next-app` 사용
   - React Native: `react-native init` 사용

3. **package.json 수정**
   - `name`을 `@market-decision/new-app`으로 변경
   - 필요한 패키지 의존성 추가

## CI/CD

### GitHub Actions

`.github/workflows/ci.yml` 파일에 CI/CD 워크플로우가 정의되어 있습니다.

주요 작업:
1. **Lint and Type Check**: 코드 품질 검사
2. **Build**: 모든 패키지 빌드
3. **Test**: 테스트 실행

### 워크플로우 실행 조건

- `main`, `develop` 브랜치에 push 시
- Pull Request 생성 시

## 인프라

### Docker Compose

로컬 개발 환경을 위한 Docker Compose 설정이 `infra/docker/`에 있습니다.

서비스:
- **PostgreSQL**: 데이터베이스 (포트 5432)
- **Redis**: 캐시 및 큐 (포트 6379)

사용법:
```bash
cd infra/docker
docker-compose up -d
```

### Terraform

프로덕션 인프라 관리를 위한 Terraform 설정이 `infra/terraform/`에 있습니다. (선택 사항)

## 다음 단계

프로젝트 구조가 생성되었으니, 다음 단계를 진행하세요:

1. **의존성 설치**
   ```bash
   pnpm install
   ```

2. **각 앱/패키지의 실제 구현 시작**
   - `packages/core`: 도메인 엔티티 및 타입 정의
   - `packages/data`: Prisma 스키마 작성
   - `packages/sources`: 데이터 소스 어댑터 구현
   - `packages/indicators`: 기술적 분석 지표 구현
   - `packages/signals`: 룰 엔진 구현
   - `apps/api`: NestJS API 구현
   - `apps/worker`: 워커 구현
   - `apps/web`: Next.js 대시보드 구현

3. **환경 변수 설정**
   - 각 앱에 `.env.example` 파일 생성
   - 필요한 환경 변수 문서화

4. **테스트 작성**
   - 각 패키지에 테스트 추가
   - 테스트 프레임워크 설정 (Jest 등)

5. **문서화**
   - 각 패키지의 README.md 작성
   - API 문서 작성
   - 아키텍처 문서 작성

## 참고 자료

- [pnpm 공식 문서](https://pnpm.io/)
- [pnpm 워크스페이스](https://pnpm.io/workspaces)
- [TypeScript 프로젝트 참조](https://www.typescriptlang.org/docs/handbook/project-references.html)
- [NestJS 공식 문서](https://docs.nestjs.com/)
- [Next.js 공식 문서](https://nextjs.org/docs)

## 문제 해결

### 의존성 설치 문제

```bash
# 캐시 정리 후 재설치
rm -rf node_modules
rm pnpm-lock.yaml
pnpm install
```

### 빌드 오류

```bash
# 모든 패키지 클린 후 재빌드
pnpm clean
pnpm build
```

### 타입 오류

```bash
# 타입 체크 실행
pnpm type-check

# 특정 패키지 타입 체크
pnpm --filter @market-decision/core type-check
```

---

이 문서는 프로젝트 생성 시점의 구조를 설명합니다. 프로젝트가 발전함에 따라 업데이트될 수 있습니다.

