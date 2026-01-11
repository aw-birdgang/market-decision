import { SignalLevel } from '@market-decision/core';
import { ApiProperty } from '@nestjs/swagger';

export class DashboardAssetItemDTO {
  @ApiProperty({ 
    description: '자산 ID', 
    example: '123e4567-e89b-12d3-a456-426614174000'
  })
  assetId: string;

  @ApiProperty({ 
    description: '자산 심볼', 
    example: 'BTC'
  })
  symbol: string;

  @ApiProperty({ 
    description: '자산 이름', 
    example: 'Bitcoin'
  })
  name: string;

  @ApiProperty({ 
    description: '합의도 점수 (0-100)', 
    example: 75,
    nullable: true
  })
  consensusScore: number | null;

  @ApiProperty({ 
    description: '시그널 레벨', 
    enum: SignalLevel,
    example: 'ENTRY_CONSIDER',
    nullable: true
  })
  signalLevel: SignalLevel | null;

  @ApiProperty({ 
    description: '최신 시그널 메시지', 
    example: 'RSI가 과매도 구간에 진입했습니다.',
    nullable: true
  })
  latestSignalMessage: string | null;

  @ApiProperty({ 
    description: '매매 타이밍 상태', 
    example: 'ENTRY_CONSIDER'
  })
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
  @ApiProperty({ 
    description: '자산 타입', 
    example: 'CRYPTO'
  })
  assetType: string;

  @ApiProperty({ 
    description: '자산 목록', 
    type: [DashboardAssetItemDTO]
  })
  items: DashboardAssetItemDTO[];

  static fromDomain(assetType: string, items: any[]): DashboardDTO {
    return {
      assetType,
      items: items.map((item) => DashboardAssetItemDTO.fromDomain(item)),
    };
  }
}
