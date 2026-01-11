import { Timeframe } from '@market-decision/core';
import { ApiProperty } from '@nestjs/swagger';

export class MetricDTO {
  @ApiProperty({ description: '메트릭 ID', example: 'metric-uuid' })
  id: string;

  @ApiProperty({ description: '자산 ID', example: 'asset-uuid' })
  assetId: string;

  @ApiProperty({ description: '가격', example: 50000.5 })
  price: number;

  @ApiProperty({ description: '거래량', nullable: true, example: 1000000 })
  volume: number | null;

  @ApiProperty({ description: '타임스탬프', example: '2024-01-01T00:00:00.000Z' })
  timestamp: Date;

  @ApiProperty({ 
    description: '타임프레임', 
    enum: Timeframe,
    example: 'H1'
  })
  timeframe: Timeframe;

  @ApiProperty({ 
    description: '원본 데이터', 
    nullable: true,
    example: { open: 50000, high: 51000, low: 49000, close: 50500 }
  })
  rawData: Record<string, unknown> | null;

  static fromDomain(metric: any): MetricDTO {
    return {
      id: metric.id,
      assetId: metric.assetId,
      price: metric.price,
      volume: metric.volume,
      timestamp: metric.timestamp,
      timeframe: metric.timeframe,
      rawData: metric.rawData,
    };
  }
}

