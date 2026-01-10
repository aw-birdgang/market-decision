import { AssetType } from '@market-decision/core';
import { ApiProperty } from '@nestjs/swagger';

export class AssetDTO {
  @ApiProperty({ description: '자산 ID' })
  id: string;

  @ApiProperty({ description: '자산 심볼', example: 'BTC' })
  symbol: string;

  @ApiProperty({ description: '자산 이름', example: 'Bitcoin' })
  name: string;

  @ApiProperty({ description: '자산 타입', enum: AssetType })
  assetType: AssetType;

  @ApiProperty({ description: '거래소', required: false })
  exchange: string | null;

  @ApiProperty({ description: '생성 시간' })
  createdAt: Date;

  @ApiProperty({ description: '수정 시간' })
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
