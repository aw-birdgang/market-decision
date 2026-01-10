import { Test, TestingModule } from '@nestjs/testing';
import { GetAssetUseCase } from './get-asset.usecase';
import { AssetRepository, Asset, AssetType } from '@market-decision/core';
import { ASSET_REPOSITORY_TOKEN } from '../asset.tokens';

describe('GetAssetUseCase', () => {
  let useCase: GetAssetUseCase;
  let repository: jest.Mocked<AssetRepository>;

  beforeEach(async () => {
    const mockRepository = {
      findById: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetAssetUseCase,
        {
          provide: ASSET_REPOSITORY_TOKEN,
          useValue: mockRepository,
        },
      ],
    }).compile();

    useCase = module.get<GetAssetUseCase>(GetAssetUseCase);
    repository = module.get(ASSET_REPOSITORY_TOKEN);
  });

  it('should be defined', () => {
    expect(useCase).toBeDefined();
  });

  it('should return an asset when found', async () => {
    const mockAsset = Asset.create({
      id: 'asset-1',
      symbol: 'BTC',
      name: 'Bitcoin',
      assetType: AssetType.CRYPTO,
      exchange: 'Binance',
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    repository.findById.mockResolvedValue(mockAsset);

    const result = await useCase.execute('asset-1');

    expect(result).toEqual(mockAsset);
    expect(repository.findById).toHaveBeenCalledWith('asset-1');
  });

  it('should return null when asset not found', async () => {
    repository.findById.mockResolvedValue(null);

    const result = await useCase.execute('non-existent');

    expect(result).toBeNull();
    expect(repository.findById).toHaveBeenCalledWith('non-existent');
  });
});

