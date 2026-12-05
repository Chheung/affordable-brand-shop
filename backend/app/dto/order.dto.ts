import { Transform, Type } from "class-transformer";
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsDateString,
  IsEmail,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from "class-validator";
import { BasePaginationFilter } from "./pagination.dto";
import {
  ORDER_STATUSES,
  PAYMENT_METHODS,
  PAYMENT_STATUSES,
} from "../entity/order.entity";
import { STORE } from "~/common/constant";

const trim = ({ value }: any) =>
  typeof value === "string" ? value.trim() : value;

export class CheckoutItemPayload {
  @IsInt()
  variant_id: number;

  @IsInt()
  @Min(1)
  @Max(STORE.MAX_QTY_PER_ITEM)
  quantity: number;
}

export class CheckoutPayload {
  @Transform(trim)
  @IsNotEmpty()
  @IsString()
  @MaxLength(255)
  customer_name: string;

  @Transform(trim)
  @IsNotEmpty()
  @Matches(/^\+?[0-9 ()-]{6,20}$/)
  phone: string;

  @Transform(({ value }) =>
    typeof value === "string" ? value.trim().toLowerCase() || undefined : value,
  )
  @IsOptional()
  @IsEmail()
  @MaxLength(255)
  email?: string;

  @Transform(trim)
  @IsNotEmpty()
  @IsString()
  @MaxLength(1000)
  address: string;

  @Transform(trim)
  @IsNotEmpty()
  @IsString()
  @MaxLength(100)
  city: string;

  @Transform(trim)
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  note?: string;

  @IsIn(PAYMENT_METHODS)
  payment_method: string;

  @Transform(({ value }) =>
    typeof value === "string" ? value.trim().toUpperCase() || undefined : value,
  )
  @IsOptional()
  @IsString()
  coupon_code?: string;

  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(50)
  @ValidateNested({ each: true })
  @Type(() => CheckoutItemPayload)
  items: CheckoutItemPayload[];
}

export class TrackOrderFilter {
  @Transform(({ value }) => value?.trim().toUpperCase())
  @IsNotEmpty()
  @IsString()
  code: string;

  @Transform(trim)
  @IsNotEmpty()
  @IsString()
  phone: string;
}

export class AdminOrderFilter extends BasePaginationFilter {
  @IsOptional()
  @IsString()
  q?: string;

  @IsOptional()
  @IsIn(ORDER_STATUSES)
  status?: string;

  @IsOptional()
  @IsIn(PAYMENT_STATUSES)
  payment_status?: string;

  @IsOptional()
  @IsDateString()
  from?: string;

  @IsOptional()
  @IsDateString()
  to?: string;
}

export class UpdateOrderStatusPayload {
  @IsIn(ORDER_STATUSES)
  status: string;

  @Transform(trim)
  @IsOptional()
  @IsString()
  @MaxLength(500)
  note?: string;
}

export class UpdatePaymentStatusPayload {
  @IsIn(PAYMENT_STATUSES)
  payment_status: string;
}

export class CartLookupPayload {
  @IsArray()
  @ArrayMaxSize(50)
  @IsInt({ each: true })
  variant_ids: number[];
}
