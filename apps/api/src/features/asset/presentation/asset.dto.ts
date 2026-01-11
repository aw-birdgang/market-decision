import { AssetType } from '@market-decision/core';
import { ApiProperty } from '@nestjs/swagger';

export class AssetDTO {
  @ApiProperty({ 
    description: '자산 ID', 
    example: '123e4567-e89b-12d3-a456-426614174000'
  })
  id: string;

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
    description: '자산 타입', 
    enum: AssetType,
    example: 'CRYPTO'
  })
  assetType: AssetType;

  @ApiProperty({ 
    description: '거래소', 
    example: 'binance',
    nullable: true
  })
  exchange: string | null;

  @ApiProperty({ 
    description: '생성 시간', 
    example: '2024-01-01T00:00:00.000Z'
  })
  createdAt: Date;

  @ApiProperty({ 
    description: '수정 시간', 
    example: '2024-01-01T00:00:00.000Z'
  })
  updatedAt: Date;

  static fromDomain(asset: any): AssetDTO {
    return {
      id: asset.id,
      symbol: asset.symbol,
      name: asset.name,
      assetType: asset.assetType,
      exchange: asset.exchange,
      createdAt: asset.createdAt,
      updatedAt: asset.updatedAt,
    };
  }
}
