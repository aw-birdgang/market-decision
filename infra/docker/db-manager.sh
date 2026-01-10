#!/bin/bash
# 데이터베이스 관리 스크립트
# 마이그레이션, seed, 상태 확인 등을 통합 관리

set -e

# 색상 정의
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 스크립트 디렉토리
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$SCRIPT_DIR"

# 설정
COMPOSE_FILE="docker-compose.dev.yml"
SERVICE_NAME="api"
STUDIO_SERVICE_NAME="prisma-studio"  # base 스테이지 사용 (tsx 포함)
DATA_PACKAGE_PATH="/app/packages/data"

# 헬퍼 함수
log_info() {
    echo -e "${BLUE}ℹ${NC} $1"
}

log_success() {
    echo -e "${GREEN}✓${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}⚠${NC} $1"
}

log_error() {
    echo -e "${RED}✗${NC} $1"
}

# Docker Compose 명령어 실행
docker_exec() {
    docker compose -f "$COMPOSE_FILE" exec "$SERVICE_NAME" sh -c "$1"
}

# Prisma Studio 컨테이너에서 실행 (base 스테이지, tsx 포함)
docker_exec_studio() {
    docker compose -f "$COMPOSE_FILE" exec "$STUDIO_SERVICE_NAME" sh -c "$1"
}

# PostgreSQL 직접 쿼리 실행
psql_query() {
    docker compose -f "$COMPOSE_FILE" exec -T postgres psql -U postgres -d market_decision -c "$1"
}

# 데이터베이스 연결 확인
check_connection() {
    log_info "Checking database connection..."
    # Prisma Studio 컨테이너 사용 (base 스테이지에 모든 도구가 있음)
    if docker_exec_studio "cd $DATA_PACKAGE_PATH && pnpm prisma:generate > /dev/null 2>&1"; then
        log_success "Database connection OK"
        return 0
    else
        log_error "Database connection failed"
        return 1
    fi
}

# 마이그레이션 상태 확인
check_migration_status() {
    log_info "Checking migration status..."
    # Prisma Studio 컨테이너 사용 (base 스테이지에 모든 도구가 있음)
    docker_exec_studio "cd $DATA_PACKAGE_PATH && npx prisma migrate status" || true
}

# 마이그레이션 실행
run_migration() {
    local migration_name="${1:-auto_$(date +%Y%m%d_%H%M%S)}"
    
    log_info "Running migration: $migration_name"
    
    # 기존 Watchlist 데이터 확인 (User 모델 추가 시)
    if psql_query "SELECT EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'Watchlist');" | grep -q "t"; then
        WATCHLIST_COUNT=$(psql_query "SELECT COUNT(*) FROM \"Watchlist\";" | tr -d ' ' | grep -o '[0-9]*' | head -1)
        
        if [ "$WATCHLIST_COUNT" -gt 0 ]; then
            log_warning "Found $WATCHLIST_COUNT existing Watchlist records"
            
            # User 테이블이 없으면 임시 User 생성
            if ! psql_query "SELECT EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'User');" | grep -q "t"; then
                log_info "Creating temporary users for existing userIds..."
                psql_query "
                    CREATE TABLE IF NOT EXISTS \"User\" (
                        id VARCHAR PRIMARY KEY,
                        email VARCHAR UNIQUE NOT NULL,
                        name VARCHAR,
                        \"createdAt\" TIMESTAMP DEFAULT NOW(),
                        \"updatedAt\" TIMESTAMP DEFAULT NOW()
                    );
                    
                    INSERT INTO \"User\" (id, email, \"createdAt\", \"updatedAt\")
                    SELECT DISTINCT 
                        \"userId\" as id,
                        'temp_' || \"userId\" || '@example.com' as email,
                        NOW() as \"createdAt\",
                        NOW() as \"updatedAt\"
                    FROM \"Watchlist\"
                    WHERE \"userId\" NOT IN (SELECT id FROM \"User\")
                    ON CONFLICT (id) DO NOTHING;
                " || true
            fi
        fi
    fi
    
    # 마이그레이션 실행 (dev 모드: 마이그레이션 파일 생성 및 적용)
    if docker_exec "cd $DATA_PACKAGE_PATH && pnpm prisma:migrate dev --name $migration_name"; then
        log_success "Migration completed successfully"
        
        # Prisma Client 자동 재생성
        regenerate_client
    else
        log_error "Migration failed"
        return 1
    fi
}

# Seed 실행
run_seed() {
    local force="${1:-false}"
    
    log_info "Running seed..."
    
    if [ "$force" = "true" ]; then
        log_warning "Force mode: This will delete existing seed data"
        read -p "Are you sure? (y/N): " confirm
        if [ "$confirm" != "y" ] && [ "$confirm" != "Y" ]; then
            log_info "Seed cancelled"
            return 0
        fi
    fi
    
    # Prisma Studio 컨테이너 사용 (base 스테이지에 tsx가 있음)
    if docker_exec_studio "cd $DATA_PACKAGE_PATH && pnpm prisma:seed"; then
        log_success "Seed completed successfully"
    else
        log_error "Seed failed"
        return 1
    fi
}

# Prisma Client 재생성
regenerate_client() {
    log_info "Regenerating Prisma Client..."
    
    if docker_exec "cd $DATA_PACKAGE_PATH && pnpm prisma:generate"; then
        log_success "Prisma Client regenerated"
    else
        log_error "Prisma Client regeneration failed"
        return 1
    fi
}

# 데이터베이스 상태 확인
check_status() {
    log_info "Checking database status..."
    
    echo ""
    echo "=== Database Tables ==="
    psql_query "\dt" || true
    
    echo ""
    echo "=== Table Row Counts ==="
    for table in User Asset Watchlist Metric Indicator Signal Consensus; do
        count=$(psql_query "SELECT COUNT(*) FROM \"$table\";" 2>/dev/null | tr -d ' ' | grep -o '[0-9]*' | head -1 || echo "0")
        echo "  $table: $count"
    done
    
    echo ""
    echo "=== Migration Status ==="
    check_migration_status
}

# 데이터베이스 리셋 (주의!)
reset_database() {
    log_warning "This will DELETE ALL DATA!"
    read -p "Are you absolutely sure? Type 'RESET' to confirm: " confirm
    
    if [ "$confirm" != "RESET" ]; then
        log_info "Reset cancelled"
        return 0
    fi
    
    log_info "Resetting database..."
    
    # 볼륨 삭제
    docker compose -f "$COMPOSE_FILE" down -v
    
    # 재시작
    docker compose -f "$COMPOSE_FILE" up -d postgres redis
    
    # PostgreSQL 준비 대기
    log_info "Waiting for PostgreSQL to be ready..."
    sleep 5
    
    # 마이그레이션 실행
    run_migration "init"
    
    # Seed 실행
    run_seed
    
    log_success "Database reset completed"
}

# 전체 업데이트 (마이그레이션 + 재생성 + Seed)
full_update() {
    log_info "Running full database update..."
    
    check_connection || return 1
    
    # 마이그레이션 상태 확인
    check_migration_status
    
    # 마이그레이션 실행 (내부에서 재생성도 수행)
    run_migration "${2:-}" || return 1
    
    # Seed 실행 (선택사항)
    read -p "Run seed? (y/N): " run_seed_confirm
    if [ "$run_seed_confirm" = "y" ] || [ "$run_seed_confirm" = "Y" ]; then
        run_seed
    fi
    
    log_success "Full update completed"
}

# 사용법 출력
show_usage() {
    cat << EOF
Database Management Script

Usage: $0 <command> [options]

Commands:
  status          Show database status and table counts
  migrate [name]  Run database migrations (optional: migration name)
  seed [force]    Run seed data (optional: 'force' to delete existing data)
  regenerate      Regenerate Prisma Client
  check           Check database connection
  reset           Reset database (WARNING: deletes all data)
  update          Full update (migrate + regenerate + optional seed)
  
Examples:
  $0 status              # Check current status
  $0 migrate             # Run migrations with auto-generated name
  $0 migrate add_users   # Run migration with specific name
  $0 seed                # Run seed
  $0 seed force          # Run seed with data deletion confirmation
  $0 update              # Full update workflow
  $0 reset               # Reset database (destructive!)

EOF
}

# 메인 로직
main() {
    case "${1:-help}" in
        status)
            check_status
            ;;
        migrate)
            run_migration "${2:-}"
            ;;
        seed)
            run_seed "${2:-false}"
            ;;
        regenerate)
            regenerate_client
            ;;
        check)
            check_connection
            ;;
        reset)
            reset_database
            ;;
        update)
            full_update
            ;;
        help|--help|-h)
            show_usage
            ;;
        *)
            log_error "Unknown command: $1"
            show_usage
            exit 1
            ;;
    esac
}

main "$@"

