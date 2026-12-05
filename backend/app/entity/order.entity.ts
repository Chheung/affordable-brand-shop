import { Column, Entity, JoinColumn, ManyToOne, OneToMany } from "typeorm";
import { BaseEntity } from "./base";
import { Customer } from "./customer.entity";
import { Coupon } from "./coupon.entity";
import { OrderItem } from "./order-item.entity";

export const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "shipped",
  "delivered",
  "cancelled",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const PAYMENT_METHODS = ["cod", "bank_transfer"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const PAYMENT_STATUSES = ["unpaid", "paid", "refunded"] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export interface StatusHistoryEntry {
  status: OrderStatus;
  at: string;
  by?: string;
  note?: string;
}

@Entity("orders")
export class Order extends BaseEntity {
  @Column({ type: "varchar", length: 20 })
  code: string;

  @Column({ type: "int", nullable: true })
  customer_id: number | null;

  @ManyToOne(() => Customer, (c) => c.orders, { onDelete: "SET NULL" })
  @JoinColumn({ name: "customer_id" })
  customer?: Customer | null;

  @Column({ type: "varchar", length: 255 })
  customer_name: string;

  @Column({ type: "varchar", length: 50 })
  phone: string;

  @Column({ type: "varchar", length: 255, nullable: true })
  email: string | null;

  @Column({ type: "text" })
  address: string;

  @Column({ type: "varchar", length: 100 })
  city: string;

  @Column({ type: "text", nullable: true })
  note: string | null;

  @Column({ type: "numeric", precision: 12, scale: 2 })
  subtotal: number;

  @Column({ type: "numeric", precision: 12, scale: 2, default: 0 })
  discount: number;

  @Column({ type: "numeric", precision: 12, scale: 2, default: 0 })
  shipping_fee: number;

  @Column({ type: "numeric", precision: 12, scale: 2 })
  total: number;

  @Column({ type: "int", nullable: true })
  coupon_id: number | null;

  @ManyToOne(() => Coupon, { onDelete: "SET NULL" })
  @JoinColumn({ name: "coupon_id" })
  coupon?: Coupon | null;

  @Column({ type: "varchar", length: 50, nullable: true })
  coupon_code: string | null;

  @Column({ type: "varchar", length: 20, default: "pending" })
  status: OrderStatus;

  @Column({ type: "varchar", length: 20 })
  payment_method: PaymentMethod;

  @Column({ type: "varchar", length: 20, default: "unpaid" })
  payment_status: PaymentStatus;

  @Column({ type: "jsonb", default: () => "'[]'::jsonb" })
  status_history: StatusHistoryEntry[];

  @OneToMany(() => OrderItem, (i) => i.order)
  items?: OrderItem[];
}
