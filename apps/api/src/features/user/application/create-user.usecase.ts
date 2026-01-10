import { Injectable, Inject } from '@nestjs/common';
import { User, UserRepository } from '@market-decision/core';
import { USER_REPOSITORY_TOKEN } from '../user.tokens';
import { v4 as uuidv4 } from 'uuid';

export interface CreateUserCommand {
  email: string;
  name?: string;
}

@Injectable()
export class CreateUserUseCase {
  constructor(@Inject(USER_REPOSITORY_TOKEN) private userRepository: UserRepository) {}

  async execute(command: CreateUserCommand): Promise<User> {
    // 이메일 중복 확인
    const existing = await this.userRepository.findByEmail(command.email);
    if (existing) {
      throw new Error(`User with email ${command.email} already exists`);
    }

    const user = User.create({
      id: uuidv4(),
      email: command.email,
      name: command.name ?? null,
    });

    return this.userRepository.create(user);
  }
}

