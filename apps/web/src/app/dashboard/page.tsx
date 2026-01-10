'use client';

import { useState } from 'react';
import useSWR from 'swr';
import { Tabs } from '@market-decision/ui';
import { AssetCard } from '../../components/dashboard/asset-card';
import { apiClient } from '../../lib/api-client';
import { AssetType, SignalLevel } from '@market-decision/core';
import { useRouter } from 'next/navigation';

// 임시 userId (실제로는 인증에서 가져옴)
const DEFAULT_USER_ID = 'user-1';

export default function DashboardPage() {
  const router = useRouter();
  const [activeAssetType, setActiveAssetType] = useState<AssetType>(AssetType.CRYPTO);

  const { data: dashboardData, error, isLoading } = useSWR(
    ['dashboard', DEFAULT_USER_ID, activeAssetType],
    () => apiClient.getDashboard(DEFAULT_USER_ID, activeAssetType),
    {
      refreshInterval: 30000, // 30초마다 갱신
    },
  );

  const handleViewDetail = (assetId: string) => {
    router.push(`/assets/${assetId}`);
  };

  const tabs = [
    {
      id: AssetType.CRYPTO,
      label: 'Crypto',
      content: (
        <div>
          {isLoading && <div className="text-center py-8">Loading...</div>}
          {error && <div className="text-center py-8 text-red-600">Error loading data</div>}
          {dashboardData && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {dashboardData.items?.map((item: any) => (
                <AssetCard
                  key={item.assetId}
                  assetId={item.assetId}
                  symbol={item.symbol}
                  name={item.name}
                  consensusScore={item.consensusScore}
                  signalLevel={item.signalLevel}
                  latestSignalMessage={item.latestSignalMessage}
                  onViewDetail={handleViewDetail}
                />
              ))}
              {dashboardData.items?.length === 0 && (
                <div className="col-span-full text-center py-8 text-gray-500">
                  관심 자산이 없습니다. Watchlist에 자산을 추가해주세요.
                </div>
              )}
            </div>
          )}
        </div>
      ),
    },
    {
      id: AssetType.STOCK,
      label: 'Stock',
      content: (
        <div>
          {isLoading && <div className="text-center py-8">Loading...</div>}
          {error && <div className="text-center py-8 text-red-600">Error loading data</div>}
          {dashboardData && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {dashboardData.items?.map((item: any) => (
                <AssetCard
                  key={item.assetId}
                  assetId={item.assetId}
                  symbol={item.symbol}
                  name={item.name}
                  consensusScore={item.consensusScore}
                  signalLevel={item.signalLevel}
                  latestSignalMessage={item.latestSignalMessage}
                  onViewDetail={handleViewDetail}
                />
              ))}
              {dashboardData.items?.length === 0 && (
                <div className="col-span-full text-center py-8 text-gray-500">
                  관심 자산이 없습니다. Watchlist에 자산을 추가해주세요.
                </div>
              )}
            </div>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">대시보드</h1>
        <p className="text-gray-600">관심 자산의 매매 타이밍을 확인하세요</p>
      </div>

      <Tabs
        tabs={tabs}
        defaultTab={activeAssetType}
        className="mt-6"
      />
    </div>
  );
}

