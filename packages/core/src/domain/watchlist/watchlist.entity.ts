// Watchlist domain entity

export class Watchlist {
  constructor(
    public readonly id: string,
    public readonly userId: string,
    public readonly assetId: string,
    public readonly createdAt: Date,
  ) {}

  static create(params: {
    id: string;
    userId: string;
    assetId: string;
    createdAt?: Date;
  }): Watchlist {
    return new Watchlist(
      params.id,
      params.userId,
      params.assetId,
      params.createdAt ?? new Date(),
    );
  }
}

