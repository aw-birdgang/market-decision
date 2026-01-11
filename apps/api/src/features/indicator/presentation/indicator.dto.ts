import { IndicatorType, Timeframe } from '@market-decision/core';
import { ApiProperty } from '@nestjs/swagger';

export class IndicatorDTO {
  @ApiProperty({ description: '지표 ID', example: 'indicator-uuid' })
  id: string;

  @ApiProperty({ description: '자산 ID', example: 'asset-uuid' })
  assetId: string;

  @ApiProperty({ description: '메트릭 ID', nullable: true, example: 'metric-uuid' })
  metricId: string | null;

  @ApiProperty({ 
    description: '지표 타입', 
    enum: IndicatorType,
    example: 'RSI'
  })
  type: IndicatorType;

  @ApiProperty({ description: '지표 값', example: 45.5 })
  value: number;

  @ApiProperty({ 
    description: '타임프레임', 
    enum: Timeframe,
    example: 'H1'
  })
  timeframe: Timeframe;

  @ApiProperty({ description: '계산 시간', example: '2024-01-01T00:00:00.000Z' })
  calculatedAt: Date;

  static fromDomain(indicator: any): IndicatorDTO {
    return {
      id: indicator.id,
      assetId: indicator.assetId,
      metricId: indicator.metricId,
      type: indicator.type,
      value: indicator.value,
      timeframe: indicator.timeframe,
      calculatedAt: indicator.calculatedAt,
    };
  }
}

