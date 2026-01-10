import { Controller, Get, Post, Body, Param, UseInterceptors } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CreateUserUseCase, CreateUserCommand } from '../application/create-user.usecase';
import { GetUserUseCase } from '../application/get-user.usecase';
import { ListUsersUseCase } from '../application/list-users.usecase';
import { UserDTO } from './user.dto';
import { CacheInterceptor } from '../../../common/interceptors/cache.interceptor';
import { CacheTTL, CacheKeyPrefix } from '../../../common/decorators/cache.decorator';

@ApiTags('users')
@Controller('users')
@UseInterceptors(CacheInterceptor)
export class UserController {
  constructor(
    private createUserUseCase: CreateUserUseCase,
    private getUserUseCase: GetUserUseCase,
    private listUsersUseCase: ListUsersUseCase,
  ) {}

  @Get()
  @CacheTTL(60)
  @CacheKeyPrefix('users:list')
  async listUsers(): Promise<UserDTO[]> {
    const users = await this.listUsersUseCase.execute();
    return users.map((user) => UserDTO.fromDomain(user));
  }

  @Get(':id')
  @CacheTTL(300)
  @CacheKeyPrefix('users:detail')
  async getUser(@Param('id') id: string): Promise<UserDTO | null> {
    const user = await this.getUserUseCase.execute(id);
    return user ? UserDTO.fromDomain(user) : null;
  }

  @Post()
  async createUser(@Body() command: CreateUserCommand): Promise<UserDTO> {
    const user = await this.createUserUseCase.execute(command);
    return UserDTO.fromDomain(user);
  }
}

