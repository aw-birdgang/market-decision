#!/bin/bash

# 프로젝트 초기 설정 스크립트

set -e

echo "🚀 Market Decision 프로젝트 설정을 시작합니다..."

# pnpm 설치 확인
if ! command -v pnpm &> /dev/null; then
    echo "❌ pnpm이 설치되어 있지 않습니다."
    echo "다음 명령어로 설치하세요: npm install -g pnpm"
    exit 1
fi

# 의존성 설치
echo "📦 의존성을 설치합니다..."
pnpm install

# Docker 서비스 시작 (선택)
read -p "Docker 서비스를 시작하시겠습니까? (y/n) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "🐳 Docker 서비스를 시작합니다..."
    cd infra/docker
    docker-compose up -d
    cd ../..
fi

echo "✅ 설정이 완료되었습니다!"
echo ""
echo "다음 명령어로 개발을 시작하세요:"
echo "  pnpm dev"

