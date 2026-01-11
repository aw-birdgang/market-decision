import { Controller, Get, Query, Param, UseInterceptors } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery } from '@nestjs/swagger';
import { GetIndicatorsUseCase, GetIndicatorsQuery } from '../application/get-indicators.usecase';
import { GetLatestIndicatorUseCase, GetLatestIndicatorQuery } from '../application/get-latest-indicator.usecase';
import { IndicatorDTO } from './indicator.dto';
import { IndicatorType, Timeframe } from '@market-decision/core';
import { CacheInterceptor } from '../../../common/interceptors/cache.interceptor';
import { CacheTTL, CacheKeyPrefix } from '../../../common/decorators/cache.decorator';

@ApiTags('indicators')
@Controller('indicators')
@UseInterceptors(CacheInterceptor)
export class IndicatorController {
  constructor(
    private getIndicatorsUseCase: GetIndicatorsUseCase,
    private getLatestIndicatorUseCase: GetLatestIndicatorUseCase,
  ) {}

  @Get()
  @ApiOperation({ summary: '지표 목록 조회', description: '특정 자산의 기술적 지표를 조회합니다. 지표 타입과 타임프레임으로 필터링 가능합니다.' })
  @ApiQuery({ name: 'assetId', description: '자산 ID', required: true, example: 'asset-uuid' })
  @ApiQuery({ name: 'indicatorType', description: '지표 타입', required: false, enum: IndicatorType })
  @ApiQuery({ name: 'timeframe', description: '타임프레임', required: false, enum: Timeframe })
  @ApiResponse({ status: 200, description: '지표 목록', type: [IndicatorDTO] })
  @ApiResponse({ status: 400, description: '잘못된 요청 (assetId 필수)' })
  @CacheTTL(120) // 2분 캐싱
  @CacheKeyPrefix('indicators:list')
  async getIndicators(
    @Query('assetId') assetId: string,
    @Query('indicatorType') indicatorType?: IndicatorType,
    @Query('timeframe') timeframe?: Timeframe,
  ): Promise<IndicatorDTO[]> {
    if (!assetId) {
      throw new Error('Asset ID is required');
    }

    const query: GetIndicatorsQuery = {
      assetId,
      indicatorType,
      timeframe,
    };
    const indicators = await this.getIndicatorsUseCase.execute(query);
    return indicators.map((indicator) => IndicatorDTO.fromDomain(indicator));
  }

  @Get('latest/:assetId')
  @ApiOperation({ summary: '최신 지표 조회', description: '특정 자산의 특정 지표 타입과 타임프레임의 최신 지표 값을 조회합니다.' })
  @ApiParam({ name: 'assetId', description: '자산 ID', example: 'asset-uuid' })
  @ApiQuery({ name: 'indicatorType', description: '지표 타입', required: true, enum: IndicatorType })
  @ApiQuery({ name: 'timeframe', description: '타임프레임', required: true, enum: Timeframe })
  @ApiResponse({ status: 200, description: '최신 지표', type: IndicatorDTO })
  @ApiResponse({ status: 404, description: '지표를 찾을 수 없음' })
  @CacheTTL(60) // 1분 캐싱
  @CacheKeyPrefix('indicators:latest')
  async getLatestIndicator(
    @Param('assetId') assetId: string,
    @Query('indicatorType') indicatorType: IndicatorType,
    @Query('timeframe') timeframe: Timeframe,
  ): Promise<IndicatorDTO | null> {
    if (!assetId || !indicatorType || !timeframe) {
      throw new Error('Asset ID, Indicator Type, and Timeframe are required');
    }

    const query: GetLatestIndicatorQuery = {
      assetId,
      indicatorType,
      timeframe,
    };
    const indicator = await this.getLatestIndicatorUseCase.execute(query);
    return indicator ? IndicatorDTO.fromDomain(indicator) : null;
  }
}

