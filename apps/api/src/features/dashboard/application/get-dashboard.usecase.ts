import { Injectable, Inject } from '@nestjs/common';
import {
  WatchlistRepository,
  ConsensusRepository,
  SignalRepository,
  AssetRepository,
  AssetType,
  SignalLevel,
} from '@market-decision/core';
import { WATCHLIST_REPOSITORY_TOKEN } from '../../watchlist/watchlist.tokens';
import { CONSENSUS_REPOSITORY_TOKEN } from '../../consensus/consensus.tokens';
import { SIGNAL_REPOSITORY_TOKEN } from '../../signal/signal.tokens';
import { ASSET_REPOSITORY_TOKEN } from '../../asset/asset.tokens';

export interface GetDashboardQuery {
  userId: string;
  assetType: AssetType;
}

export interface DashboardAssetItem {
  assetId: string;
  symbol: string;
  name: string;
  consensusScore: number | null;
  signalLevel: SignalLevel | null;
  latestSignalMessage: string | null;
}

@Injectable()
export class GetDashboardUseCase {
  constructor(
    @Inject(WATCHLIST_REPOSITORY_TOKEN) private watchlistRepository: WatchlistRepository,
    @Inject(CONSENSUS_REPOSITORY_TOKEN) private consensusRepository: ConsensusRepository,
    @Inject(SIGNAL_REPOSITORY_TOKEN) private signalRepository: SignalRepository,
    @Inject(ASSET_REPOSITORY_TOKEN) private assetRepository: AssetRepository,
  ) {}

  async execute(query: GetDashboardQuery): Promise<DashboardAssetItem[]> {
    // 1. Watchlist 조회
    const watchlists = await this.watchlistRepository.findByUserId(query.userId);

    // 2. 각 자산별 정보 수집
    const dashboardItems: DashboardAssetItem[] = [];

    for (const watchlist of watchlists) {
      // Asset 정보 조회
      const asset = await this.assetRepository.findById(watchlist.assetId);
      if (!asset || asset.assetType !== query.assetType) {
        continue; // 해당 assetType이 아니면 스킵
      }

      // 최신 Consensus 조회 (가장 최근 타임프레임)
      const consensusList = await this.consensusRepository.findByAssetId(watchlist.assetId);
      const latestConsensus = consensusList.length > 0 ? consensusList[0] : null;

      // 최신 Signal 조회
      const latestSignal = await this.signalRepository.findLatestByAssetId(watchlist.assetId);

      dashboardItems.push({
        assetId: watchlist.assetId,
        symbol: asset.symbol,
        name: asset.name,
        consensusScore: latestConsensus?.score ?? null,
        signalLevel: latestSignal?.level ?? null,
        latestSignalMessage: latestSignal?.message ?? null,
      });
    }

    return dashboardItems;
  }
}

