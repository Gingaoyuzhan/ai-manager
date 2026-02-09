import { IsString, IsOptional, MinLength, MaxLength } from 'class-validator';

export class CreateIdeaDto {
  @IsString()
  @MinLength(2, { message: '产品名称至少2个字符' })
  @MaxLength(200, { message: '产品名称最多200个字符' })
  name: string;

  @IsString()
  @MinLength(20, { message: '产品描述至少20个字符' })
  description: string;

  @IsString()
  @MinLength(10, { message: '目标用户描述至少10个字符' })
  targetUsers: string;

  @IsString()
  @MinLength(10, { message: '问题描述至少10个字符' })
  problem: string;

  @IsString()
  @IsOptional()
  solution?: string;

  @IsString()
  @IsOptional()
  industry?: string;

  @IsString()
  @IsOptional()
  businessModel?: string;
}

export class UpdateIdeaDto {
  @IsString()
  @IsOptional()
  @MinLength(2)
  @MaxLength(200)
  name?: string;

  @IsString()
  @IsOptional()
  @MinLength(20)
  description?: string;

  @IsString()
  @IsOptional()
  @MinLength(10)
  targetUsers?: string;

  @IsString()
  @IsOptional()
  @MinLength(10)
  problem?: string;

  @IsString()
  @IsOptional()
  solution?: string;

  @IsString()
  @IsOptional()
  industry?: string;

  @IsString()
  @IsOptional()
  businessModel?: string;
}
