import { Timeframe } from '@market-decision/core';
import { ApiProperty } from '@nestjs/swagger';

export class ConsensusDTO {
  @ApiProperty({ 
    description: '합의도 ID', 
    example: '123e4567-e89b-12d3-a456-426614174000'
  })
  id: string;

  @ApiProperty({ 
    description: '자산 ID', 
    example: '123e4567-e89b-12d3-a456-426614174000'
  })
  assetId: string;

  @ApiProperty({ 
    description: '합의도 점수 (0-100)', 
    example: 75
  })
  score: number;

  @ApiProperty({ 
    description: '지표별 방향성 정보', 
    example: { RSI: 'BULLISH', MACD: 'BULLISH', MA: 'NEUTRAL' }
  })
  indicators: Record<string, unknown>;

  @ApiProperty({ 
    description: '타임프레임', 
    enum: Timeframe,
    example: 'H1'
  })
  timeframe: Timeframe;

  @ApiProperty({ 
    description: '계산 시간', 
    example: '2024-01-01T00:00:00.000Z'
  })
  calculatedAt: Date;

  static fromDomain(consensus: any): ConsensusDTO {
    return {
      id: consensus.id,
      assetId: consensus.assetId,
      score: consensus.score,
      indicators: consensus.indicators,
      timeframe: consensus.timeframe,
      calculatedAt: consensus.calculatedAt,
    };
  }
}

