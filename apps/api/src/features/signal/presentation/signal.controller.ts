import { Controller, Get, Query, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery } from '@nestjs/swagger';
import { GetSignalsUseCase, GetSignalsQuery } from '../application/get-signals.usecase';
import { GetSignalTimelineUseCase, GetSignalTimelineQuery } from '../application/get-signal-timeline.usecase';
import { SignalDTO } from './signal.dto';
import { SignalLevel } from '@market-decision/core';

@ApiTags('signals')
@Controller('signals')
export class SignalController {
  constructor(
    private getSignalsUseCase: GetSignalsUseCase,
    private getSignalTimelineUseCase: GetSignalTimelineUseCase,
  ) {}

  @Get()
  @ApiOperation({ 
    summary: '시그널 조회', 
    description: '특정 자산의 매매 시그널을 조회합니다. 레벨과 날짜 범위로 필터링 가능합니다.' 
  })
  @ApiQuery({ name: 'assetId', description: '자산 ID', required: true, example: '123e4567-e89b-12d3-a456-426614174000' })
  @ApiQuery({ name: 'level', description: '시그널 레벨', required: false, enum: SignalLevel, example: 'ENTRY_CONSIDER' })
  @ApiQuery({ name: 'startDate', description: '시작 날짜 (ISO 8601)', required: false, example: '2024-01-01T00:00:00Z' })
  @ApiQuery({ name: 'endDate', description: '종료 날짜 (ISO 8601)', required: false, example: '2024-01-31T23:59:59Z' })
  @ApiResponse({ status: 200, description: '시그널 목록', type: [SignalDTO] })
  @ApiResponse({ status: 400, description: '잘못된 요청 (assetId 필수)' })
  async getSignals(
    @Query('assetId') assetId: string,
    @Query('level') level?: SignalLevel,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ): Promise<SignalDTO[]> {
    const query: GetSignalsQuery = {
      assetId,
      level,
      startDate: startDate ? new Date(startDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
    };
    const signals = await this.getSignalsUseCase.execute(query);
    return signals.map((signal) => SignalDTO.fromDomain(signal));
  }

  @Get('timeline/:assetId')
  @ApiOperation({ 
    summary: '시그널 타임라인 조회', 
    description: '특정 자산의 시그널 타임라인을 최신순으로 조회합니다.' 
  })
  @ApiParam({ name: 'assetId', description: '자산 ID', example: '123e4567-e89b-12d3-a456-426614174000' })
  @ApiQuery({ name: 'limit', description: '반환할 최대 개수', required: false, example: 50, type: Number })
  @ApiResponse({ status: 200, description: '시그널 타임라인', type: [SignalDTO] })
  @ApiResponse({ status: 400, description: '잘못된 요청' })
  async getSignalTimeline(
    @Param('assetId') assetId: string,
    @Query('limit') limit?: number,
  ): Promise<SignalDTO[]> {
    const query: GetSignalTimelineQuery = { assetId, limit };
    const signals = await this.getSignalTimelineUseCase.execute(query);
    return signals.map((signal) => SignalDTO.fromDomain(signal));
  }
}

