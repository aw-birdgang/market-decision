import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { GetConsensusUseCase, GetConsensusQuery } from '../application/get-consensus.usecase';
import { ConsensusDTO } from './consensus.dto';
import { Timeframe } from '@market-decision/core';

@ApiTags('consensus')
@Controller('consensus')
export class ConsensusController {
  constructor(private getConsensusUseCase: GetConsensusUseCase) {}

  @Get()
  async getConsensus(
    @Query('assetId') assetId: string,
    @Query('timeframe') timeframe?: Timeframe,
  ): Promise<ConsensusDTO | null> {
    const query: GetConsensusQuery = { assetId, timeframe };
    const consensus = await this.getConsensusUseCase.execute(query);
    return consensus ? ConsensusDTO.fromDomain(consensus) : null;
  }
}

