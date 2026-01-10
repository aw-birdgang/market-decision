import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { GetDashboardUseCase, GetDashboardQuery } from '../application/get-dashboard.usecase';
import { DashboardDTO } from './dashboard.dto';
import { AssetType } from '@market-decision/core';

@ApiTags('dashboard')
@Controller('dashboard')
export class DashboardController {
  constructor(private getDashboardUseCase: GetDashboardUseCase) {}

  @Get()
  async getDashboard(
    @Query('userId') userId: string,
    @Query('assetType') assetType: AssetType,
  ): Promise<DashboardDTO> {
    const query: GetDashboardQuery = { userId, assetType };
    const items = await this.getDashboardUseCase.execute(query);
    return DashboardDTO.fromDomain(assetType, items);
  }
}

