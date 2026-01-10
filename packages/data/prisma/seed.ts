import { PrismaClient, AssetType, Timeframe } from '../src/generated/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // 기존 데이터 정리 (선택사항)
  // await prisma.watchlist.deleteMany();
  // await prisma.consensus.deleteMany();
  // await prisma.signal.deleteMany();
  // await prisma.indicator.deleteMany();
  // await prisma.metric.deleteMany();
  // await prisma.asset.deleteMany();
  // await prisma.user.deleteMany();

  // 샘플 사용자 생성
  console.log('👤 Creating sample users...');
  
  const sampleUsers = [
    { email: 'user1@example.com', name: '사용자 1' },
    { email: 'user2@example.com', name: '사용자 2' },
    { email: 'user3@example.com', name: '사용자 3' },
  ];

  const createdUsers = [];
  
  for (const userData of sampleUsers) {
    const user = await prisma.user.upsert({
      where: { email: userData.email },
      update: {},
      create: userData,
    });
    createdUsers.push(user);
    console.log(`  ✓ Created/Updated: ${user.email} - ${user.name || 'No name'}`);
  }

  // 암호화폐 자산 생성
  const cryptoAssets = [
    { symbol: 'BTC', name: 'Bitcoin', assetType: AssetType.CRYPTO, exchange: 'binance' },
    { symbol: 'ETH', name: 'Ethereum', assetType: AssetType.CRYPTO, exchange: 'binance' },
    { symbol: 'BNB', name: 'BNB', assetType: AssetType.CRYPTO, exchange: 'binance' },
    { symbol: 'SOL', name: 'Solana', assetType: AssetType.CRYPTO, exchange: 'binance' },
    { symbol: 'ADA', name: 'Cardano', assetType: AssetType.CRYPTO, exchange: 'binance' },
  ];

  // 주식 자산 생성
  const stockAssets = [
    { symbol: 'AAPL', name: 'Apple Inc.', assetType: AssetType.STOCK, exchange: 'NASDAQ' },
    { symbol: 'GOOGL', name: 'Alphabet Inc.', assetType: AssetType.STOCK, exchange: 'NASDAQ' },
    { symbol: 'MSFT', name: 'Microsoft Corporation', assetType: AssetType.STOCK, exchange: 'NASDAQ' },
    { symbol: 'TSLA', name: 'Tesla, Inc.', assetType: AssetType.STOCK, exchange: 'NASDAQ' },
    { symbol: 'NVDA', name: 'NVIDIA Corporation', assetType: AssetType.STOCK, exchange: 'NASDAQ' },
  ];

  console.log('📊 Creating assets...');
  
  // 자산 생성 (upsert 사용하여 중복 방지)
  const createdAssets = [];
  
  for (const asset of [...cryptoAssets, ...stockAssets]) {
    const created = await prisma.asset.upsert({
      where: { symbol: asset.symbol },
      update: {},
      create: asset,
    });
    createdAssets.push(created);
    console.log(`  ✓ Created/Updated: ${asset.symbol} - ${asset.name}`);
  }

  // 샘플 메트릭 데이터 생성 (최근 7일치)
  console.log('📈 Creating sample metrics...');
  
  const now = new Date();
  const sampleAssets = createdAssets.slice(0, 3); // 처음 3개 자산만 샘플 데이터 생성
  
  for (const asset of sampleAssets) {
    const timeframes = asset.assetType === AssetType.CRYPTO 
      ? [Timeframe.M15, Timeframe.H1, Timeframe.H4]
      : [Timeframe.D1];
    
    for (const timeframe of timeframes) {
      // 최근 7일치 데이터 생성
      for (let i = 0; i < 7; i++) {
        const timestamp = new Date(now);
        timestamp.setDate(timestamp.getDate() - i);
        
        // 시간대별로 조정
        if (timeframe === Timeframe.M15) {
          timestamp.setHours(Math.floor(Math.random() * 24), Math.floor(Math.random() * 4) * 15, 0, 0);
        } else if (timeframe === Timeframe.H1) {
          timestamp.setHours(Math.floor(Math.random() * 24), 0, 0, 0);
        } else if (timeframe === Timeframe.H4) {
          timestamp.setHours(Math.floor(Math.random() * 6) * 4, 0, 0, 0);
        } else {
          timestamp.setHours(0, 0, 0, 0);
        }

        const basePrice = asset.assetType === AssetType.CRYPTO 
          ? (asset.symbol === 'BTC' ? 45000 : asset.symbol === 'ETH' ? 2500 : 100)
          : (asset.symbol === 'AAPL' ? 180 : asset.symbol === 'GOOGL' ? 140 : 400);
        
        const price = basePrice * (0.95 + Math.random() * 0.1); // ±5% 변동
        const volume = Math.random() * 1000000;

        await prisma.metric.create({
          data: {
            assetId: asset.id,
            price,
            volume,
            timestamp,
            timeframe,
            rawData: {
              open: price * 0.99,
              high: price * 1.01,
              low: price * 0.98,
              close: price,
            },
          },
        });
      }
    }
    console.log(`  ✓ Created metrics for ${asset.symbol}`);
  }

  console.log('✅ Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Error during seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

