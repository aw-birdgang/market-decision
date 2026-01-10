'use client';

import { useState } from 'react';
import useSWR from 'swr';
import { Card, Button, Badge } from '@market-decision/ui';
import { apiClient } from '../../lib/api-client';
import { AssetType } from '@market-decision/core';

const DEFAULT_USER_ID = 'user-1';

export default function WatchlistPage() {
  const [selectedAssetType, setSelectedAssetType] = useState<AssetType>(AssetType.CRYPTO);
  const [searchQuery, setSearchQuery] = useState('');

  const { data: watchlist, mutate } = useSWR(
    ['watchlist', DEFAULT_USER_ID],
    () => apiClient.getWatchlist(DEFAULT_USER_ID),
  );

  const { data: assets } = useSWR(
    ['assets', selectedAssetType],
    () => apiClient.getAssets(selectedAssetType),
  );

  const handleAddToWatchlist = async (assetId: string) => {
    try {
      await apiClient.addToWatchlist(DEFAULT_USER_ID, assetId);
      mutate();
    } catch (error) {
      console.error('Failed to add to watchlist:', error);
    }
  };

  const handleRemoveFromWatchlist = async (assetId: string) => {
    try {
      await apiClient.removeFromWatchlist(DEFAULT_USER_ID, assetId);
      mutate();
    } catch (error) {
      console.error('Failed to remove from watchlist:', error);
    }
  };

  const watchlistAssetIds = new Set(watchlist?.map((item: any) => item.assetId) || []);
  const filteredAssets = assets?.filter((asset: any) =>
    asset.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
    asset.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">관심 자산 관리</h1>
        <p className="text-gray-600">관심 자산을 추가하거나 제거하세요</p>
      </div>

      <div className="mb-6">
        <div className="flex gap-4 mb-4">
          <button
            onClick={() => setSelectedAssetType(AssetType.CRYPTO)}
            className={`px-4 py-2 rounded-lg font-medium ${
              selectedAssetType === AssetType.CRYPTO
                ? 'bg-blue-600 text-white'
                : 'bg-gray-200 text-gray-700'
            }`}
          >
            Crypto
          </button>
          <button
            onClick={() => setSelectedAssetType(AssetType.STOCK)}
            className={`px-4 py-2 rounded-lg font-medium ${
              selectedAssetType === AssetType.STOCK
                ? 'bg-blue-600 text-white'
                : 'bg-gray-200 text-gray-700'
            }`}
          >
            Stock
          </button>
        </div>

        <input
          type="text"
          placeholder="자산 검색..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredAssets?.map((asset: any) => {
          const isInWatchlist = watchlistAssetIds.has(asset.id);
          return (
            <Card key={asset.id} className="p-4">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h3 className="text-lg font-semibold">{asset.symbol}</h3>
                  <p className="text-sm text-gray-600">{asset.name}</p>
                </div>
                <Badge variant={asset.assetType === 'CRYPTO' ? 'info' : 'neutral'}>
                  {asset.assetType}
                </Badge>
              </div>
              {isInWatchlist ? (
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => handleRemoveFromWatchlist(asset.id)}
                  className="w-full"
                >
                  제거
                </Button>
              ) : (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => handleAddToWatchlist(asset.id)}
                  className="w-full"
                >
                  추가
                </Button>
              )}
            </Card>
          );
        })}
      </div>

      {filteredAssets?.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          검색 결과가 없습니다.
        </div>
      )}
    </div>
  );
}

