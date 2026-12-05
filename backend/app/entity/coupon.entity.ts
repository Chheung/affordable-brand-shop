import { Column, Entity } from "typeorm";
import { BaseEntity } from "./base";

export const COUPON_TYPES = ["percent", "fixed"] as const;
export type CouponType = (typeof COUPON_TYPES)[number];

@Entity("coupons")
export class Coupon extends BaseEntity {
  @Column({ type: "varchar", length: 50 })
  code: string;

  @Column({ type: "varchar", length: 20 })
  type: CouponType;

  @Column({ type: "numeric", precision: 12, scale: 2 })
  value: number;

  @Column({ type: "numeric", precision: 12, scale: 2, default: 0 })
  min_subtotal: number;

  @Column({ type: "numeric", precision: 12, scale: 2, nullable: true })
  max_discount: number | null;

  @Column({ type: "int", nullable: true })
  usage_limit: number | null;

  @Column({ type: "int", default: 0 })
  used_count: number;

  @Column({ type: "timestamptz", nullable: true })
  starts_at: Date | null;

  @Column({ type: "timestamptz", nullable: true })
  ends_at: Date | null;

  @Column({ type: "boolean", default: true })
  is_active: boolean;
}
