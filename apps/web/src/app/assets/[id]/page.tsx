'use client';

import { use } from 'react';
import useSWR from 'swr';
import { Card, Badge, Tabs } from '@market-decision/ui';
import { apiClient } from '../../../lib/api-client';
import { Timeframe, SignalLevel } from '@market-decision/core';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function AssetDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  
  const { data: asset } = useSWR(`asset-${id}`, () => apiClient.getAsset(id));
  const { data: indicators } = useSWR(`indicators-${id}`, () => apiClient.getIndicators(id));
  const { data: signals } = useSWR(`signals-${id}`, () => apiClient.getSignalTimeline(id, 20));
  const { data: consensus } = useSWR(`consensus-${id}`, () => apiClient.getConsensus(id));

  const getSignalBadgeVariant = (level: SignalLevel | null) => {
    if (!level) return 'neutral';
    switch (level) {
      case SignalLevel.ENTRY_CONSIDER:
        return 'success';
      case SignalLevel.WAIT:
        return 'warning';
      case SignalLevel.RISK_WARNING:
        return 'danger';
      default:
        return 'neutral';
    }
  };

  const timeframeTabs = [
    { id: Timeframe.M15, label: '15분' },
    { id: Timeframe.H1, label: '1시간' },
    { id: Timeframe.H4, label: '4시간' },
    { id: Timeframe.D1, label: '1일' },
    { id: Timeframe.W1, label: '1주' },
  ];

  const indicatorData = indicators?.map((ind: any) => ({
    name: ind.type,
    value: ind.value,
    timeframe: ind.timeframe,
    date: new Date(ind.calculatedAt).toLocaleDateString(),
  }));

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          {asset?.symbol} - {asset?.name}
        </h1>
        <Badge variant={asset?.assetType === 'CRYPTO' ? 'info' : 'neutral'}>
          {asset?.assetType}
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <Card title="합의도">
          <div className="text-center">
            <div className="text-4xl font-bold text-blue-600 mb-2">
              {consensus?.score ?? 'N/A'}
            </div>
            <p className="text-sm text-gray-600">0-100 점수</p>
          </div>
        </Card>

        <Card title="최신 시그널">
          {signals && signals.length > 0 ? (
            <div>
              <Badge variant={getSignalBadgeVariant(signals[0]?.level)}>
                {signals[0]?.level || '정보 없음'}
              </Badge>
              <p className="text-sm text-gray-700 mt-2">{signals[0]?.message}</p>
            </div>
          ) : (
            <p className="text-sm text-gray-500">시그널 정보가 없습니다.</p>
          )}
        </Card>

        <Card title="지표 수">
          <div className="text-center">
            <div className="text-4xl font-bold text-gray-900 mb-2">
              {indicators?.length ?? 0}
            </div>
            <p className="text-sm text-gray-600">계산된 지표</p>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="지표 차트">
          {indicatorData && indicatorData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={indicatorData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="value" stroke="#8884d8" />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-center text-gray-500 py-8">지표 데이터가 없습니다.</p>
          )}
        </Card>

        <Card title="시그널 타임라인">
          <div className="space-y-4 max-h-96 overflow-y-auto">
            {signals && signals.length > 0 ? (
              signals.map((signal: any) => (
                <div key={signal.id} className="border-l-4 border-blue-500 pl-4 py-2">
                  <div className="flex items-center gap-2 mb-1">
                    <Badge variant={getSignalBadgeVariant(signal.level)}>
                      {signal.level}
                    </Badge>
                    <span className="text-xs text-gray-500">
                      {new Date(signal.timestamp).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-sm text-gray-700">{signal.message}</p>
                </div>
              ))
            ) : (
              <p className="text-center text-gray-500 py-8">시그널이 없습니다.</p>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}

