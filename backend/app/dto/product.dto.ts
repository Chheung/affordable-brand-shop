import { Transform, Type } from "class-transformer";
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from "class-validator";
import { BasePaginationFilter } from "./pagination.dto";

export class ProductVariantPayload {
  @IsOptional()
  @IsInt()
  id?: number;

  @Transform(({ value }) => value?.trim())
  @IsNotEmpty()
  @IsString()
  @MaxLength(50)
  name: string;

  @Transform(({ value }) => value?.trim() || null)
  @IsOptional()
  @IsString()
  @MaxLength(100)
  sku?: string | null;

  @IsInt()
  @Min(0)
  @Max(1000000)
  stock: number;
}

export class CreateProductPayload {
  @Transform(({ value }) => value?.trim())
  @IsNotEmpty()
  @IsString()
  @MaxLength(255)
  name: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  slug?: string;

  @IsOptional()
  @IsString()
  description?: string | null;

  @IsOptional()
  @IsInt()
  brand_id?: number | null;

  @IsOptional()
  @IsInt()
  category_id?: number | null;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  price: number;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  compare_at_price?: number | null;

  @IsArray()
  @ArrayMaxSize(10)
  @IsString({ each: true })
  images: string[];

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;

  @IsOptional()
  @IsBoolean()
  is_featured?: boolean;

  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(50)
  @ValidateNested({ each: true })
  @Type(() => ProductVariantPayload)
  variants: ProductVariantPayload[];
}

export class UpdateProductPayload {
  @Transform(({ value }) => value?.trim())
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  @MaxLength(255)
  name?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  slug?: string;

  @IsOptional()
  @IsString()
  description?: string | null;

  @IsOptional()
  @IsInt()
  brand_id?: number | null;

  @IsOptional()
  @IsInt()
  category_id?: number | null;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  price?: number;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  compare_at_price?: number | null;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(10)
  @IsString({ each: true })
  images?: string[];

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;

  @IsOptional()
  @IsBoolean()
  is_featured?: boolean;

  @IsOptional()
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(50)
  @ValidateNested({ each: true })
  @Type(() => ProductVariantPayload)
  variants?: ProductVariantPayload[];
}

export class AdminProductFilter extends BasePaginationFilter {
  @IsOptional()
  @IsString()
  q?: string;

  @IsOptional()
  @Transform(({ value }) => +value)
  @IsInt()
  category_id?: number;

  @IsOptional()
  @Transform(({ value }) => +value)
  @IsInt()
  brand_id?: number;

  @IsOptional()
  @IsIn(["active", "inactive", "featured", "low_stock", "out_of_stock"])
  status?: string;
}

export const SHOP_SORTS = ["newest", "price_asc", "price_desc", "popular"];

export class ShopProductFilter extends BasePaginationFilter {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  q?: string;

  @IsOptional()
  @IsString()
  category?: string;

  @IsOptional()
  @IsString()
  brand?: string;

  @IsOptional()
  @Transform(({ value }) => +value)
  @IsNumber()
  @Min(0)
  min_price?: number;

  @IsOptional()
  @Transform(({ value }) => +value)
  @IsNumber()
  @Min(0)
  max_price?: number;

  @IsOptional()
  @Transform(({ value }) => value === "true")
  @IsBoolean()
  on_sale?: boolean;

  @IsOptional()
  @Transform(({ value }) => value === "true")
  @IsBoolean()
  in_stock?: boolean;

  @IsOptional()
  @IsIn(SHOP_SORTS)
  sort?: string;
}
