// Consensus Repository Port (Interface)

import { Consensus } from '../consensus.entity';
import { Timeframe } from '../../../types';

export interface ConsensusRepository {
  findById(id: string): Promise<Consensus | null>;
  findByAssetId(assetId: string): Promise<Consensus[]>;
  findByAssetIdAndTimeframe(assetId: string, timeframe: Timeframe): Promise<Consensus[]>;
  findLatestByAssetId(assetId: string, timeframe: Timeframe): Promise<Consensus | null>;
  create(consensus: Consensus): Promise<Consensus>;
  update(consensus: Consensus): Promise<Consensus>;
  delete(id: string): Promise<void>;
}

