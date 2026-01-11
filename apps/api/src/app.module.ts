import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { CacheModule } from '@nestjs/cache-manager';
import { AssetModule } from './features/asset/asset.module';
import { WatchlistModule } from './features/watchlist/watchlist.module';
import { DashboardModule } from './features/dashboard/dashboard.module';
import { IndicatorModule } from './features/indicator/indicator.module';
import { SignalModule } from './features/signal/signal.module';
import { ConsensusModule } from './features/consensus/consensus.module';
import { UserModule } from './features/user/user.module';
import { MetricModule } from './features/metric/metric.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env'],
    }),
    CacheModule.register({
      ttl: 60, // 기본 TTL 60초
      max: 100, // 최대 캐시 항목 수
      isGlobal: true,
    }),
    AssetModule,
    WatchlistModule,
    DashboardModule,
    IndicatorModule,
    SignalModule,
    ConsensusModule,
    UserModule,
    MetricModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
