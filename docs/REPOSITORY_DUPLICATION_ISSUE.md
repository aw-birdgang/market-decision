# Repository 중복 문제 분석

## 문제 상황

현재 `apps/api`와 `apps/worker` 두 프로젝트에서 **동일한 Prisma Repository 구현체가 중복**되어 있습니다.

## 중복된 Repository 목록

| Repository | apps/api 위치 | apps/worker 위치 |
|-----------|---------------|------------------|
| `PrismaSignalRepository` | `apps/api/src/features/signal/infrastructure/repositories/prisma-signal.repository.ts` | `apps/worker/src/infrastructure/repositories/prisma-signal.repository.ts` |
| `PrismaConsensusRepository` | `apps/api/src/features/consensus/infrastructure/repositories/prisma-consensus.repository.ts` | `apps/worker/src/infrastructure/repositories/prisma-consensus.repository.ts` |
| `PrismaIndicatorRepository` | `apps/api/src/features/indicator/infrastructure/repositories/prisma-indicator.repository.ts` | `apps/worker/src/infrastructure/repositories/prisma-indicator.repository.ts` |
| `PrismaAssetRepository` | `apps/api/src/features/asset/infrastructure/repositories/prisma-asset.repository.ts` | `apps/worker/src/infrastructure/repositories/prisma-asset.repository.ts` |
| `PrismaMetricRepository` | `apps/api/src/features/metric/infrastructure/repositories/prisma-metric.repository.ts` | `apps/worker/src/infrastructure/repositories/prisma-metric.repository.ts` |

## 문제점

### 1. 코드 중복 (DRY 원칙 위반)
- 동일한 코드가 두 곳에 존재
- 수정 시 두 곳 모두 수정해야 함
- 실수로 한 곳만 수정하면 버그 발생 가능

### 2. 유지보수 어려움
- Repository 로직 변경 시 두 곳 모두 수정 필요
- 테스트 코드도 중복 작성 필요

### 3. 일관성 문제
- 한쪽만 수정되면 동작이 달라질 수 있음
- 버전 관리가 어려움

## 현재 구조

### apps/api 구조
```
apps/api/src/features/
├── signal/
│   └── infrastructure/
│       └── repositories/
│           └── prisma-signal.repository.ts
├── consensus/
│   └── infrastructure/
│       └── repositories/
│           └── prisma-consensus.repository.ts
└── ...
```

### apps/worker 구조
```
apps/worker/src/infrastructure/
└── repositories/
    ├── prisma-signal.repository.ts
    ├── prisma-consensus.repository.ts
    ├── prisma-indicator.repository.ts
    ├── prisma-asset.repository.ts
    └── prisma-metric.repository.ts
```

## 해결 방안

### 방안 1: 공유 패키지로 이동 (권장)

**구조**:
```
packages/
└── data/
    ├── prisma/
    │   └── schema.prisma
    └── src/
        ├── repositories/          # Repository 구현체
        │   ├── prisma-signal.repository.ts
        │   ├── prisma-consensus.repository.ts
        │   ├── prisma-indicator.repository.ts
        │   ├── prisma-asset.repository.ts
        │   └── prisma-metric.repository.ts
        └── index.ts               # export
```

**장점**:
- ✅ 단일 소스 오브 트루스
- ✅ 코드 중복 제거
- ✅ 유지보수 용이
- ✅ Prisma와 함께 관리 (논리적 일관성)

**단점**:
- ⚠️ 패키지 구조 변경 필요
- ⚠️ import 경로 변경 필요

### 방안 2: Infrastructure 패키지 생성

**구조**:
```
packages/
└── infrastructure/
    └── src/
        └── repositories/
            ├── prisma-signal.repository.ts
            ├── prisma-consensus.repository.ts
            └── ...
```

**장점**:
- ✅ Infrastructure 레이어 분리
- ✅ Domain과 Infrastructure 명확히 구분

**단점**:
- ⚠️ 새로운 패키지 생성 필요
- ⚠️ data 패키지와의 관계 고려 필요

### 방안 3: 현재 구조 유지 (비권장)

**현재 상태 유지**:
- 각 프로젝트에서 독립적으로 Repository 관리
- 중복 코드 허용

**단점**:
- ❌ 코드 중복
- ❌ 유지보수 어려움
- ❌ 일관성 문제

## 권장 해결책: packages/data로 이동

### 이유

1. **논리적 일관성**: Prisma 스키마와 Repository가 같은 패키지에 위치
2. **의존성 관리**: `@market-decision/data` 패키지가 이미 Prisma를 관리
3. **간단한 구조**: 추가 패키지 생성 불필요

### 구현 계획

1. **Repository 파일 이동**
   ```
   packages/data/src/repositories/
   ├── prisma-signal.repository.ts
   ├── prisma-consensus.repository.ts
   ├── prisma-indicator.repository.ts
   ├── prisma-asset.repository.ts
   ├── prisma-metric.repository.ts
   └── index.ts
   ```

2. **packages/data/src/index.ts 수정**
   ```typescript
   export * from './repositories';
   ```

3. **apps/api와 apps/worker에서 import 변경**
   ```typescript
   // 변경 전
   import { PrismaSignalRepository } from './infrastructure/repositories/prisma-signal.repository';
   
   // 변경 후
   import { PrismaSignalRepository } from '@market-decision/data';
   ```

4. **기존 파일 삭제**
   - apps/api의 중복 Repository 파일 삭제
   - apps/worker의 중복 Repository 파일 삭제

## 마이그레이션 체크리스트

- [ ] packages/data/src/repositories/ 디렉토리 생성
- [ ] Repository 파일들을 packages/data로 이동
- [ ] packages/data/src/index.ts에 export 추가
- [ ] apps/api의 import 경로 수정
- [ ] apps/worker의 import 경로 수정
- [ ] 기존 중복 파일 삭제
- [ ] 테스트 실행 및 확인
- [ ] 빌드 확인

## 참고

- Prisma는 이미 `packages/data`에서 중앙 관리됨
- Repository도 같은 패키지로 이동하면 일관성 유지
- Clean Architecture 원칙에 따라 Infrastructure는 공유 가능

