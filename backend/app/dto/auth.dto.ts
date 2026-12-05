import { Transform } from "class-transformer";
import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from "class-validator";

const trim = ({ value }: any) =>
  typeof value === "string" ? value.trim() : value;
const lower = ({ value }: any) =>
  typeof value === "string" ? value.trim().toLowerCase() : value;

export class AdminLoginPayload {
  @Transform(trim)
  @IsNotEmpty()
  @IsString()
  username: string;

  @IsNotEmpty()
  @IsString()
  password: string;
}

export class CustomerRegisterPayload {
  @Transform(trim)
  @IsNotEmpty()
  @IsString()
  @MaxLength(255)
  name: string;

  @Transform(lower)
  @IsNotEmpty()
  @IsEmail()
  @MaxLength(255)
  email: string;

  @Transform(trim)
  @IsOptional()
  @IsString()
  @MaxLength(50)
  phone?: string;

  @IsNotEmpty()
  @IsString()
  @MinLength(6)
  @MaxLength(100)
  password: string;
}

export class CustomerLoginPayload {
  @Transform(lower)
  @IsNotEmpty()
  @IsEmail()
  email: string;

  @IsNotEmpty()
  @IsString()
  password: string;
}

export class UpdateProfilePayload {
  @Transform(trim)
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  @MaxLength(255)
  name?: string;

  @Transform(trim)
  @IsOptional()
  @IsString()
  @MaxLength(50)
  phone?: string;

  @Transform(trim)
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  address?: string;

  @Transform(trim)
  @IsOptional()
  @IsString()
  @MaxLength(100)
  city?: string;
}

export class ChangePasswordPayload {
  @IsNotEmpty()
  @IsString()
  current_password: string;

  @IsNotEmpty()
  @IsString()
  @MinLength(6)
  @MaxLength(100)
  new_password: string;
}
