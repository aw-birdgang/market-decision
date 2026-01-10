// 데이터베이스 연결 확인 및 데이터 조회 스크립트
import { PrismaClient } from './src/generated/client';

const prisma = new PrismaClient({
  log: ['query', 'error', 'warn'],
});

async function checkDatabase() {
  try {
    console.log('🔍 Checking database connection...');
    console.log('DATABASE_URL:', process.env.DATABASE_URL?.replace(/:[^:@]+@/, ':****@') || 'Not set');
    
    // 연결 테스트
    await prisma.$connect();
    console.log('✅ Database connected successfully');
    
    // Asset 개수 확인
    const assetCount = await prisma.asset.count();
    console.log(`\n📊 Total Assets: ${assetCount}`);
    
    if (assetCount > 0) {
      // 최근 5개 자산 조회
      const assets = await prisma.asset.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
      });
      
      console.log('\n📋 Recent Assets:');
      assets.forEach((asset) => {
        console.log(`  - ${asset.symbol} (${asset.name}) - ${asset.assetType}`);
      });
      
      // Metric 개수 확인
      const metricCount = await prisma.metric.count();
      console.log(`\n📈 Total Metrics: ${metricCount}`);
    } else {
      console.log('\n⚠️  No assets found in database');
      console.log('💡 Make sure you are connected to the correct database');
    }
    
    // 데이터베이스 이름 확인 (PostgreSQL)
    const result = await prisma.$queryRaw<Array<{ current_database: string }>>`
      SELECT current_database();
    `;
    console.log(`\n🗄️  Current Database: ${result[0]?.current_database || 'Unknown'}`);
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkDatabase();

