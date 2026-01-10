# PlantUML Diagrams

이 디렉토리에는 market-decision 프로젝트의 아키텍처와 구조를 이해하기 위한 PlantUML 다이어그램들이 포함되어 있습니다.

## 다이어그램 목록

### 1. Monorepo Structure (`01-monorepo-structure.puml`)
- 전체 Monorepo 구조
- apps와 packages 간의 관계
- 패키지 의존성

### 2. Clean Architecture Layers (`02-clean-architecture-layers.puml`)
- Clean Architecture 레이어 구조
- Presentation, Application, Domain, Infrastructure 레이어
- 의존성 방향 및 규칙

### 3. Feature Structure (`03-feature-structure.puml`)
- Feature 기반 구조 예시 (Asset Feature)
- 각 레이어의 구성 요소
- Repository 패턴 구현

### 4. Data Flow (`04-data-flow.puml`)
- 전체 데이터 파이프라인
- 수집 → 저장 → 계산 → 판정 → 조회 흐름
- Worker Job 역할

### 5. Database ERD (`05-database-erd.puml`)
- 데이터베이스 엔티티 관계도
- Prisma Schema 기반
- 테이블 관계 및 인덱스

### 6. System Architecture (`06-system-architecture.puml`)
- 전체 시스템 아키텍처
- Frontend, Backend, Infrastructure 구성
- 외부 서비스 연동

### 7. UseCase Flow (`07-usecase-flow.puml`)
- UseCase 실행 플로우 예시
- GetDashboardUseCase
- CalculateConsensusUseCase

### 8. Worker Job Chain (`08-worker-job-chain.puml`)
- Worker Job 체인 처리 흐름
- BullMQ Queue 시스템
- 에러 처리 및 재시도 전략

### 9. Package Dependencies (`09-package-dependencies.puml`)
- 패키지 간 의존성 그래프
- 의존성 방향 규칙
- 레이어별 역할

### 10. Deployment Architecture (`10-deployment-architecture.puml`)
- 배포 아키텍처
- 로드 밸런싱
- 확장성 고려사항

## 사용 방법

### PlantUML 뷰어 설치

#### VS Code Extension
1. VS Code에서 "PlantUML" 확장 설치
2. `.puml` 파일 열기
3. `Alt + D` 또는 우클릭 → "Preview PlantUML"

#### 온라인 뷰어
- [PlantUML Online Server](http://www.plantuml.com/plantuml/uml/)
- 파일 내용을 복사하여 붙여넣기

#### 로컬 설치
```bash
# Java 설치 필요
brew install plantuml  # macOS
# 또는
npm install -g node-plantuml
```

### 다이어그램 생성

```bash
# PNG로 변환
plantuml -tpng *.puml

# SVG로 변환
plantuml -tsvg *.puml

# PDF로 변환
plantuml -tpdf *.puml
```

## 다이어그램 업데이트

프로젝트 구조가 변경되면 해당 다이어그램도 함께 업데이트해야 합니다.

주요 변경 시나리오:
- 새로운 Feature 추가
- 패키지 구조 변경
- 데이터베이스 스키마 변경
- 아키텍처 패턴 변경

## 참고 자료

- [PlantUML 공식 문서](https://plantuml.com/)
- [PlantUML 문법 가이드](https://plantuml.com/guide)
- [Clean Architecture](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html)

