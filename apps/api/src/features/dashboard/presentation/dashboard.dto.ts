import { SignalLevel } from '@market-decision/core';
import { ApiProperty } from '@nestjs/swagger';

export class DashboardAssetItemDTO {
  @ApiProperty({ description: '자산 ID' })
  assetId: string;

  @ApiProperty({ description: '자산 심볼' })
  symbol: string;

  @ApiProperty({ description: '자산 이름' })
  name: string;

  @ApiProperty({ description: '합의도 점수 (0-100)', nullable: true })
  consensusScore: number | null;

  @ApiProperty({ description: '시그널 레벨', enum: SignalLevel, nullable: true })
  signalLevel: SignalLevel | null;

  @ApiProperty({ description: '최신 시그널 메시지', nullable: true })
  latestSignalMessage: string | null;

  @ApiProperty({ description: '매매 타이밍 상태' })
  tradingStatus: 'ENTRY_CONSIDER' | 'WAIT' | 'RISK_WARNING' | 'UNKNOWN';

  static fromDomain(item: any): DashboardAssetItemDTO {
    return {
      assetId: item.assetId,
      symbol: item.symbol,
      name: item.name,
      consensusScore: item.consensusScore,
      signalLevel: item.signalLevel,
      latestSignalMessage: item.latestSignalMessage,
      tradingStatus: item.signalLevel || 'UNKNOWN',
    };
  }
}

export class DashboardDTO {
  @ApiProperty({ description: '자산 타입' })
  assetType: string;

  @ApiProperty({ description: '자산 목록', type: [DashboardAssetItemDTO] })
  items: DashboardAssetItemDTO[];

  static fromDomain(assetType: string, items: any[]): DashboardDTO {
    return {
      assetType,
      items: items.map((item) => DashboardAssetItemDTO.fromDomain(item)),
    };
  }
}
