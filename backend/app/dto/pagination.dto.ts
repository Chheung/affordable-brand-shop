import { IsIn, IsInt, IsOptional, IsString, Max, Min } from "class-validator";
import { Transform } from "class-transformer";

export class BasePaginationFilter {
  @Transform(({ value }) => (value ? +value : 1))
  @IsInt()
  @Min(1)
  page: number = 1;

  @Transform(({ value }) => (value ? +value : 10))
  @IsInt()
  @Min(1)
  @Max(100)
  limit: number = 10;

  @IsOptional()
  @Transform(({ value }) => value?.toUpperCase())
  @IsIn(["ASC", "DESC"])
  order_by?: "ASC" | "DESC";

  @IsOptional()
  @IsString()
  order_by_field?: string;
}
