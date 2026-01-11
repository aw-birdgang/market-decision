import { Controller, Get, Post, Body, Param, UseInterceptors } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiBody } from '@nestjs/swagger';
import { CreateUserUseCase, CreateUserCommand } from '../application/create-user.usecase';
import { GetUserUseCase } from '../application/get-user.usecase';
import { ListUsersUseCase } from '../application/list-users.usecase';
import { UserDTO, CreateUserDTO } from './user.dto';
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
  @ApiOperation({ summary: '사용자 목록 조회', description: '전체 사용자 목록을 조회합니다.' })
  @ApiResponse({ status: 200, description: '사용자 목록', type: [UserDTO] })
  @CacheTTL(60)
  @CacheKeyPrefix('users:list')
  async listUsers(): Promise<UserDTO[]> {
    const users = await this.listUsersUseCase.execute();
    return users.map((user) => UserDTO.fromDomain(user));
  }

  @Get(':id')
  @ApiOperation({ summary: '사용자 상세 조회', description: '특정 사용자의 상세 정보를 조회합니다.' })
  @ApiParam({ name: 'id', description: '사용자 ID', example: '123e4567-e89b-12d3-a456-426614174000' })
  @ApiResponse({ status: 200, description: '사용자 정보', type: UserDTO })
  @ApiResponse({ status: 404, description: '사용자를 찾을 수 없음' })
  @CacheTTL(300)
  @CacheKeyPrefix('users:detail')
  async getUser(@Param('id') id: string): Promise<UserDTO | null> {
    const user = await this.getUserUseCase.execute(id);
    return user ? UserDTO.fromDomain(user) : null;
  }

  @Post()
  @ApiOperation({ summary: '사용자 생성', description: '새로운 사용자를 생성합니다.' })
  @ApiBody({ type: CreateUserDTO, description: '사용자 생성 요청' })
  @ApiResponse({ status: 201, description: '사용자 생성 성공', type: UserDTO })
  @ApiResponse({ status: 400, description: '잘못된 요청 (이메일 중복 또는 형식 오류)' })
  async createUser(@Body() dto: CreateUserDTO): Promise<UserDTO> {
    const command: CreateUserCommand = {
      email: dto.email,
      name: dto.name,
    };
    const user = await this.createUserUseCase.execute(command);
    return UserDTO.fromDomain(user);
  }
}

