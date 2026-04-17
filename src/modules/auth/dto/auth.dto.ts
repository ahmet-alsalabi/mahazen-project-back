import { IsEmail, IsString, MinLength, IsOptional, IsEnum } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum Role {
  ADMIN = 'ADMIN',
  USER = 'USER',
  VIEWER = 'VIEWER',
}

export class RegisterDto {
  @ApiProperty({ description: 'البريد الإلكتروني' })
  @IsEmail()
  email: string;

  @ApiProperty({ description: 'كلمة المرور', minLength: 6 })
  @IsString()
  @MinLength(6)
  password: string;

  @ApiProperty({ description: 'الاسم' })
  @IsString()
  name: string;

  @ApiPropertyOptional({ description: 'الصلاحية', enum: Role })
  @IsEnum(Role)
  @IsOptional()
  role?: Role;
}

export class LoginDto {
  @ApiProperty({ description: 'البريد الإلكتروني' })
  @IsEmail()
  email: string;

  @ApiProperty({ description: 'كلمة المرور' })
  @IsString()
  password: string;
}
