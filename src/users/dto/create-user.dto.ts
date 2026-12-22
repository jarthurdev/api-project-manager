import { Transform } from 'class-transformer';
import { IsEmail, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateUserDto {
  @Transform(({ value }) => trimString(value))
  @IsString()
  @IsNotEmpty()
  name: string;

  @Transform(({ value }) => trimString(value))
  @IsEmail()
  email: string;

  @Transform(({ value }) => trimString(value))
  @IsOptional()
  @IsString()
  photo?: string;
}

function trimString(value: unknown): unknown {
  return typeof value === 'string' ? value.trim() : value;
}
