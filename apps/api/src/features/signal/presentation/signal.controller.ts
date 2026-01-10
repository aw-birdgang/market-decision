import { Controller, Get, Query, Param } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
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
  async getSignalTimeline(
    @Param('assetId') assetId: string,
    @Query('limit') limit?: number,
  ): Promise<SignalDTO[]> {
    const query: GetSignalTimelineQuery = { assetId, limit };
    const signals = await this.getSignalTimelineUseCase.execute(query);
    return signals.map((signal) => SignalDTO.fromDomain(signal));
  }
}

