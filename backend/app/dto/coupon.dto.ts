import { Transform } from "class-transformer";
import {
  IsBoolean,
  IsDateString,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  Matches,
  Min,
} from "class-validator";
import { COUPON_TYPES } from "../entity/coupon.entity";

const upper = ({ value }: any) =>
  typeof value === "string" ? value.trim().toUpperCase() : value;

export class CreateCouponPayload {
  @Transform(upper)
  @IsNotEmpty()
  @Matches(/^[A-Z0-9_-]{3,50}$/)
  code: string;

  @IsIn(COUPON_TYPES)
  type: string;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  value: number;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  min_subtotal?: number;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  max_discount?: number | null;

  @IsOptional()
  @IsInt()
  @Min(1)
  usage_limit?: number | null;

  @IsOptional()
  @IsDateString()
  starts_at?: string | null;

  @IsOptional()
  @IsDateString()
  ends_at?: string | null;

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}

export class UpdateCouponPayload {
  @Transform(upper)
  @IsOptional()
  @Matches(/^[A-Z0-9_-]{3,50}$/)
  code?: string;

  @IsOptional()
  @IsIn(COUPON_TYPES)
  type?: string;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  value?: number;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  min_subtotal?: number;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  max_discount?: number | null;

  @IsOptional()
  @IsInt()
  @Min(1)
  usage_limit?: number | null;

  @IsOptional()
  @IsDateString()
  starts_at?: string | null;

  @IsOptional()
  @IsDateString()
  ends_at?: string | null;

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}

export class ValidateCouponPayload {
  @Transform(upper)
  @IsNotEmpty()
  code: string;

  @IsNumber()
  @Min(0)
  subtotal: number;
}
