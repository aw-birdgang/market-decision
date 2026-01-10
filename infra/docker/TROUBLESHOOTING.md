# 문제 해결 가이드

## 이미지 다운로드가 멈추는 경우

### 1. 이미지를 미리 다운로드

```bash
# 이미지를 개별적으로 먼저 다운로드
docker pull postgres:15-alpine
docker pull redis:7-alpine

# 그 다음 docker compose 실행
docker compose -f docker-compose.dev.yml up -d
```

### 2. Docker Desktop 상태 확인

```bash
# Docker Desktop이 실행 중인지 확인
docker ps

# Docker Desktop 재시작
# Applications > Docker > Quit Docker Desktop
# 그 다음 다시 실행
```

### 3. 네트워크 문제 해결

```bash
# Docker 네트워크 확인
docker network ls

# DNS 설정 확인 (필요시)
# Docker Desktop > Settings > Docker Engine
# 다음 설정 추가:
# {
#   "dns": ["8.8.8.8", "8.8.4.4"]
# }
```

### 4. 타임아웃 설정 추가

docker-compose.dev.yml에 다음 설정 추가:

```yaml
services:
  postgres:
    # ... 기존 설정 ...
    pull_policy: always
    restart: unless-stopped
```

### 5. 로그 확인

```bash
# 상세 로그로 실행
docker compose -f docker-compose.dev.yml up --verbose

# 또는 백그라운드 실행 후 로그 확인
docker compose -f docker-compose.dev.yml up -d
docker compose -f docker-compose.dev.yml logs -f
```

### 6. 강제 재시작

```bash
# 진행 중인 작업 중단
Ctrl + C

# 기존 컨테이너 정리
docker compose -f docker-compose.dev.yml down

# 이미지 다시 다운로드
docker compose -f docker-compose.dev.yml pull

# 실행
docker compose -f docker-compose.dev.yml up -d
```

## 일반적인 문제

### 포트 충돌

```bash
# 포트 사용 확인
lsof -i :5432  # PostgreSQL
lsof -i :6379  # Redis
lsof -i :3000  # API

# 사용 중인 포트를 종료하거나 docker-compose.yml에서 포트 변경
```

### 권한 문제

```bash
# Docker 그룹에 사용자 추가 (Linux)
sudo usermod -aG docker $USER

# macOS에서는 Docker Desktop 권한 설정 확인
# System Preferences > Security & Privacy > Privacy > Full Disk Access
```

### 디스크 공간 부족

```bash
# Docker 디스크 사용량 확인
docker system df

# 사용하지 않는 리소스 정리
docker system prune -a
```

