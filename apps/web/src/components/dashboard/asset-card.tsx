'use client';

import { Card, Badge } from '@market-decision/ui';
import { SignalLevel } from '@market-decision/core';

interface AssetCardProps {
  assetId: string;
  symbol: string;
  name: string;
  consensusScore: number | null;
  signalLevel: SignalLevel | null;
  latestSignalMessage: string | null;
  onViewDetail: (assetId: string) => void;
}

export function AssetCard({
  symbol,
  name,
  consensusScore,
  signalLevel,
  latestSignalMessage,
  onViewDetail,
}: AssetCardProps) {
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

  const getSignalLabel = (level: SignalLevel | null) => {
    if (!level) return '정보 없음';
    switch (level) {
      case SignalLevel.ENTRY_CONSIDER:
        return '진입 고려';
      case SignalLevel.WAIT:
        return '관망';
      case SignalLevel.RISK_WARNING:
        return '리스크 주의';
      default:
        return '정보 없음';
    }
  };

  const getConsensusColor = (score: number | null) => {
    if (score === null) return 'text-gray-500';
    if (score >= 70) return 'text-green-600';
    if (score >= 50) return 'text-blue-600';
    if (score >= 30) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => onViewDetail(symbol)}>
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-xl font-bold text-gray-900">{symbol}</h3>
          <p className="text-sm text-gray-600">{name}</p>
        </div>
        <Badge variant={getSignalBadgeVariant(signalLevel)}>
          {getSignalLabel(signalLevel)}
        </Badge>
      </div>

      <div className="space-y-3">
        <div>
          <div className="flex justify-between items-center mb-1">
            <span className="text-sm text-gray-600">합의도</span>
            <span className={`text-lg font-semibold ${getConsensusColor(consensusScore)}`}>
              {consensusScore !== null ? `${consensusScore}` : 'N/A'}
            </span>
          </div>
          {consensusScore !== null && (
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className={`h-2 rounded-full ${
                  consensusScore >= 70
                    ? 'bg-green-500'
                    : consensusScore >= 50
                    ? 'bg-blue-500'
                    : consensusScore >= 30
                    ? 'bg-yellow-500'
                    : 'bg-red-500'
                }`}
                style={{ width: `${consensusScore}%` }}
              />
            </div>
          )}
        </div>

        {latestSignalMessage && (
          <div className="pt-2 border-t border-gray-200">
            <p className="text-sm text-gray-700">{latestSignalMessage}</p>
          </div>
        )}
      </div>
    </Card>
  );
}

