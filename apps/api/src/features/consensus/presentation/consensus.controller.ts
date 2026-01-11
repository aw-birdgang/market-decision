import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { GetConsensusUseCase, GetConsensusQuery } from '../application/get-consensus.usecase';
import { ConsensusDTO } from './consensus.dto';
import { Timeframe } from '@market-decision/core';

@ApiTags('consensus')
@Controller('consensus')
export class ConsensusController {
  constructor(private getConsensusUseCase: GetConsensusUseCase) {}

  @Get()
  @ApiOperation({ 
    summary: '합의도 조회', 
    description: '특정 자산의 지표 합의도를 조회합니다. 여러 지표가 같은 방향을 보는지 점수로 표현합니다.' 
  })
  @ApiQuery({ name: 'assetId', description: '자산 ID', required: true, example: '123e4567-e89b-12d3-a456-426614174000' })
  @ApiQuery({ name: 'timeframe', description: '타임프레임', required: false, enum: Timeframe, example: 'H1' })
  @ApiResponse({ status: 200, description: '합의도 정보', type: ConsensusDTO })
  @ApiResponse({ status: 404, description: '합의도 데이터를 찾을 수 없음' })
  async getConsensus(
    @Query('assetId') assetId: string,
    @Query('timeframe') timeframe?: Timeframe,
  ): Promise<ConsensusDTO | null> {
    const query: GetConsensusQuery = { assetId, timeframe };
    const consensus = await this.getConsensusUseCase.execute(query);
    return consensus ? ConsensusDTO.fromDomain(consensus) : null;
  }
}
