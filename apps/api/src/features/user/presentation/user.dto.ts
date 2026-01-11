import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsEmail, IsOptional } from 'class-validator';

export class CreateUserDTO {
  @ApiProperty({ 
    description: '이메일', 
    example: 'user@example.com',
    required: true
  })
  @IsEmail()
  @IsString()
  email: string;

  @ApiProperty({ 
    description: '이름', 
    example: '홍길동',
    required: false
  })
  @IsString()
  @IsOptional()
  name?: string;
}

export class UserDTO {
  @ApiProperty({ 
    description: '사용자 ID', 
    example: '123e4567-e89b-12d3-a456-426614174000'
  })
  id: string;

  @ApiProperty({ 
    description: '이메일', 
    example: 'user@example.com'
  })
  email: string;

  @ApiProperty({ 
    description: '이름', 
    example: '홍길동',
    nullable: true
  })
  name: string | null;

  @ApiProperty({ 
    description: '생성 시간', 
    example: '2024-01-01T00:00:00.000Z'
  })
  createdAt: Date;

  @ApiProperty({ 
    description: '수정 시간', 
    example: '2024-01-01T00:00:00.000Z'
  })
  updatedAt: Date;

  static fromDomain(user: any): UserDTO {
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }
}

