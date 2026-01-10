// User domain entity

export class User {
  constructor(
    public readonly id: string,
    public readonly email: string,
    public readonly name: string | null,
    public readonly createdAt: Date,
    public readonly updatedAt: Date,
  ) {}

  static create(params: {
    id: string;
    email: string;
    name?: string | null;
    createdAt?: Date;
    updatedAt?: Date;
  }): User {
    return new User(
      params.id,
      params.email,
      params.name ?? null,
      params.createdAt ?? new Date(),
      params.updatedAt ?? new Date(),
    );
  }
}

