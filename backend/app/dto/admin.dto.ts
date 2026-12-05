import { Transform } from "class-transformer";
import {
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from "class-validator";

export class CreateAdminPayload {
  @Transform(({ value }) => value?.trim().toLowerCase())
  @IsNotEmpty()
  @Matches(/^[a-z0-9_.]{3,50}$/)
  username: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  name?: string;

  @IsNotEmpty()
  @IsString()
  @MinLength(6)
  password: string;

  @IsOptional()
  @IsBoolean()
  is_super?: boolean;
}

export class UpdateAdminPayload {
  @IsOptional()
  @IsString()
  @MaxLength(255)
  name?: string;

  @IsOptional()
  @IsString()
  @MinLength(6)
  password?: string;

  @IsOptional()
  @IsBoolean()
  is_super?: boolean;

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}
