import { SignalType, SignalLevel } from '@market-decision/core';
import { ApiProperty } from '@nestjs/swagger';

export class SignalDTO {
  @ApiProperty({ 
    description: '시그널 ID', 
    example: '123e4567-e89b-12d3-a456-426614174000'
  })
  id: string;

  @ApiProperty({ 
    description: '자산 ID', 
    example: '123e4567-e89b-12d3-a456-426614174000'
  })
  assetId: string;

  @ApiProperty({ 
    description: '시그널 타입', 
    enum: SignalType,
    example: 'OPPORTUNITY'
  })
  type: SignalType;

  @ApiProperty({ 
    description: '시그널 레벨', 
    enum: SignalLevel,
    example: 'ENTRY_CONSIDER'
  })
  level: SignalLevel;

  @ApiProperty({ 
    description: '시그널 메시지', 
    example: 'RSI가 과매도 구간에 진입했습니다.'
  })
  message: string;

  @ApiProperty({ 
    description: '관련 지표 정보', 
    example: { RSI: 30, MACD: -0.5 }
  })
  indicators: Record<string, unknown>;

  @ApiProperty({ 
    description: '시그널 발생 시간', 
    example: '2024-01-01T00:00:00.000Z'
  })
  timestamp: Date;

  static fromDomain(signal: any): SignalDTO {
    return {
      id: signal.id,
      assetId: signal.assetId,
      type: signal.type,
      level: signal.level,
      message: signal.message,
      indicators: signal.indicators,
      timestamp: signal.timestamp,
    };
  }
}

