import { Injectable, Inject } from '@nestjs/common';
import { User, UserRepository } from '@market-decision/core';
import { USER_REPOSITORY_TOKEN } from '../user.tokens';

@Injectable()
export class ListUsersUseCase {
  constructor(@Inject(USER_REPOSITORY_TOKEN) private userRepository: UserRepository) {}

  async execute(): Promise<User[]> {
    return this.userRepository.findAll();
  }
}

