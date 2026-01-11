import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { GetDashboardUseCase, GetDashboardQuery } from '../application/get-dashboard.usecase';
import { DashboardDTO } from './dashboard.dto';
import { AssetType } from '@market-decision/core';

@ApiTags('dashboard')
@Controller('dashboard')
export class DashboardController {
  constructor(private getDashboardUseCase: GetDashboardUseCase) {}

  @Get()
  @ApiOperation({ 
    summary: '대시보드 조회', 
    description: '사용자의 관심 자산 중 특정 자산 타입(Crypto/Stock)에 대한 대시보드 데이터를 조회합니다. 각 자산의 합의도 점수, 시그널 레벨, 최신 시그널 메시지를 포함합니다.' 
  })
  @ApiQuery({ name: 'userId', description: '사용자 ID', required: true, example: '123e4567-e89b-12d3-a456-426614174000' })
  @ApiQuery({ name: 'assetType', description: '자산 타입', required: true, enum: AssetType, example: 'CRYPTO' })
  @ApiResponse({ status: 200, description: '대시보드 데이터', type: DashboardDTO })
  @ApiResponse({ status: 400, description: '잘못된 요청 (필수 파라미터 누락)' })
  async getDashboard(
    @Query('userId') userId: string,
    @Query('assetType') assetType: AssetType,
  ): Promise<DashboardDTO> {
    const query: GetDashboardQuery = { userId, assetType };
    const items = await this.getDashboardUseCase.execute(query);
    return DashboardDTO.fromDomain(assetType, items);
  }
}

