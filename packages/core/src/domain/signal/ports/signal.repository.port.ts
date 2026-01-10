// Signal Repository Port (Interface)

import { Signal } from '../signal.entity';
import { SignalLevel } from '../../../types';

export interface SignalRepository {
  findById(id: string): Promise<Signal | null>;
  findByAssetId(assetId: string): Promise<Signal[]>;
  findByAssetIdAndLevel(assetId: string, level: SignalLevel): Promise<Signal[]>;
  findByAssetIdAndTimeRange(
    assetId: string,
    startDate: Date,
    endDate: Date,
  ): Promise<Signal[]>;
  findLatestByAssetId(assetId: string): Promise<Signal | null>;
  create(signal: Signal): Promise<Signal>;
  createMany(signals: Signal[]): Promise<Signal[]>;
  update(signal: Signal): Promise<Signal>;
  delete(id: string): Promise<void>;
}

