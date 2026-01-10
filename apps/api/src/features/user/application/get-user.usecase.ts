import { Injectable, Inject } from '@nestjs/common';
import { User, UserRepository } from '@market-decision/core';
import { USER_REPOSITORY_TOKEN } from '../user.tokens';

@Injectable()
export class GetUserUseCase {
  constructor(@Inject(USER_REPOSITORY_TOKEN) private userRepository: UserRepository) {}

  async execute(id: string): Promise<User | null> {
    return this.userRepository.findById(id);
  }
}

