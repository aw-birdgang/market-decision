import { Controller, Get, Query, Param, UseInterceptors } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery } from '@nestjs/swagger';
import { GetMetricsUseCase, GetMetricsQuery } from '../application/get-metrics.usecase';
import { GetLatestMetricUseCase, GetLatestMetricQuery } from '../application/get-latest-metric.usecase';
import { MetricDTO } from './metric.dto';
import { Timeframe } from '@market-decision/core';
import { CacheInterceptor } from '../../../common/interceptors/cache.interceptor';
import { CacheTTL, CacheKeyPrefix } from '../../../common/decorators/cache.decorator';

@ApiTags('metrics')
@Controller('metrics')
@UseInterceptors(CacheInterceptor)
export class MetricController {
  constructor(
    private getMetricsUseCase: GetMetricsUseCase,
    private getLatestMetricUseCase: GetLatestMetricUseCase,
  ) {}

  @Get()
  @ApiOperation({ 
    summary: '메트릭 목록 조회', 
    description: '특정 자산의 가격 및 거래량 메트릭을 조회합니다. 타임프레임과 날짜 범위로 필터링 가능합니다.' 
  })
  @ApiQuery({ name: 'assetId', description: '자산 ID', required: true, example: '123e4567-e89b-12d3-a456-426614174000' })
  @ApiQuery({ name: 'timeframe', description: '타임프레임', required: false, enum: Timeframe, example: 'H1' })
  @ApiQuery({ name: 'startDate', description: '시작 날짜 (ISO 8601)', required: false, example: '2024-01-01T00:00:00Z' })
  @ApiQuery({ name: 'endDate', description: '종료 날짜 (ISO 8601)', required: false, example: '2024-01-31T23:59:59Z' })
  @ApiResponse({ status: 200, description: '메트릭 목록', type: [MetricDTO] })
  @ApiResponse({ status: 400, description: '잘못된 요청 (assetId 필수)' })
  @CacheTTL(60) // 1분 캐싱
  @CacheKeyPrefix('metrics:list')
  async getMetrics(
    @Query('assetId') assetId: string,
    @Query('timeframe') timeframe?: Timeframe,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ): Promise<MetricDTO[]> {
    if (!assetId) {
      throw new Error('Asset ID is required');
    }

    const query: GetMetricsQuery = {
      assetId,
      timeframe,
      startDate: startDate ? new Date(startDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
    };
    const metrics = await this.getMetricsUseCase.execute(query);
    return metrics.map((metric) => MetricDTO.fromDomain(metric));
  }

  @Get('latest/:assetId')
  @ApiOperation({ 
    summary: '최신 메트릭 조회', 
    description: '특정 자산의 특정 타임프레임의 최신 가격 및 거래량 메트릭을 조회합니다.' 
  })
  @ApiParam({ name: 'assetId', description: '자산 ID', example: '123e4567-e89b-12d3-a456-426614174000' })
  @ApiQuery({ name: 'timeframe', description: '타임프레임', required: true, enum: Timeframe, example: 'H1' })
  @ApiResponse({ status: 200, description: '최신 메트릭', type: MetricDTO })
  @ApiResponse({ status: 404, description: '메트릭을 찾을 수 없음' })
  @CacheTTL(60) // 1분 캐싱
  @CacheKeyPrefix('metrics:latest')
  async getLatestMetric(
    @Param('assetId') assetId: string,
    @Query('timeframe') timeframe: Timeframe,
  ): Promise<MetricDTO | null> {
    if (!assetId || !timeframe) {
      throw new Error('Asset ID and Timeframe are required');
    }

    const query: GetLatestMetricQuery = {
      assetId,
      timeframe,
    };
    const metric = await this.getLatestMetricUseCase.execute(query);
    return metric ? MetricDTO.fromDomain(metric) : null;
  }
}

