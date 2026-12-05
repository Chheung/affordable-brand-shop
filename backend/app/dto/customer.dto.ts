import { IsOptional, IsString } from "class-validator";
import { BasePaginationFilter } from "./pagination.dto";

export class AdminCustomerFilter extends BasePaginationFilter {
  @IsOptional()
  @IsString()
  q?: string;
}
