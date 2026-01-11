import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsUUID } from 'class-validator';

export class AddToWatchlistDTO {
  @ApiProperty({ 
    description: '사용자 ID', 
    example: '123e4567-e89b-12d3-a456-426614174000',
    type: String,
    required: true
  })
  @IsString()
  @IsNotEmpty()
  @IsUUID()
  userId: string;

  @ApiProperty({ 
    description: '자산 ID', 
    example: '123e4567-e89b-12d3-a456-426614174001',
    type: String,
    required: true
  })
  @IsString()
  @IsNotEmpty()
  @IsUUID()
  assetId: string;
}

export class WatchlistDTO {
  @ApiProperty({ 
    description: '관심 자산 ID', 
    example: '123e4567-e89b-12d3-a456-426614174002'
  })
  id: string;

  @ApiProperty({ 
    description: '사용자 ID', 
    example: '123e4567-e89b-12d3-a456-426614174000'
  })
  userId: string;

  @ApiProperty({ 
    description: '자산 ID', 
    example: '123e4567-e89b-12d3-a456-426614174001'
  })
  assetId: string;

  @ApiProperty({ 
    description: '생성 시간', 
    example: '2024-01-01T00:00:00.000Z'
  })
  createdAt: Date;

  static fromDomain(watchlist: any): WatchlistDTO {
    return {
      id: watchlist.id,
      userId: watchlist.userId,
      assetId: watchlist.assetId,
      createdAt: watchlist.createdAt,
    };
  }
}

export class WatchlistWithAssetDTO {
  @ApiProperty({ 
    description: '관심 자산 ID', 
    example: '123e4567-e89b-12d3-a456-426614174002'
  })
  id: string;

  @ApiProperty({ 
    description: '사용자 ID', 
    example: '123e4567-e89b-12d3-a456-426614174000'
  })
  userId: string;

  @ApiProperty({ 
    description: '자산 ID', 
    example: '123e4567-e89b-12d3-a456-426614174001'
  })
  assetId: string;

  @ApiProperty({ 
    description: '생성 시간', 
    example: '2024-01-01T00:00:00.000Z'
  })
  createdAt: Date;

  @ApiProperty({ 
    description: '자산 정보',
    example: {
      id: '123e4567-e89b-12d3-a456-426614174001',
      symbol: 'BTC',
      name: 'Bitcoin',
      assetType: 'CRYPTO'
    }
  })
  asset: {
    id: string;
    symbol: string;
    name: string;
    assetType: string;
  };

  static fromDomain(watchlist: any, asset: any): WatchlistWithAssetDTO {
    return {
      id: watchlist.id,
      userId: watchlist.userId,
      assetId: watchlist.assetId,
      createdAt: watchlist.createdAt,
      asset: {
        id: asset.id,
        symbol: asset.symbol,
        name: asset.name,
        assetType: asset.assetType,
      },
    };
  }
}

