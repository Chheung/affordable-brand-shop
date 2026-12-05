import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Order } from "./order.entity";
import { Product } from "./product.entity";
import { ProductVariant } from "./product-variant.entity";

@Entity("order_items")
export class OrderItem {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "int" })
  order_id: number;

  @ManyToOne(() => Order, (o) => o.items, { onDelete: "CASCADE" })
  @JoinColumn({ name: "order_id" })
  order?: Order;

  @Column({ type: "int", nullable: true })
  product_id: number | null;

  @ManyToOne(() => Product, { onDelete: "SET NULL" })
  @JoinColumn({ name: "product_id" })
  product?: Product | null;

  @Column({ type: "int", nullable: true })
  variant_id: number | null;

  @ManyToOne(() => ProductVariant, { onDelete: "SET NULL" })
  @JoinColumn({ name: "variant_id" })
  variant?: ProductVariant | null;

  @Column({ type: "varchar", length: 255 })
  product_name: string;

  @Column({ type: "varchar", length: 100, nullable: true })
  brand_name: string | null;

  @Column({ type: "varchar", length: 50 })
  variant_name: string;

  @Column({ type: "varchar", length: 500, nullable: true })
  image_url: string | null;

  @Column({ type: "numeric", precision: 12, scale: 2 })
  unit_price: number;

  @Column({ type: "int" })
  quantity: number;

  @Column({ type: "numeric", precision: 12, scale: 2 })
  line_total: number;

  @CreateDateColumn({ type: "timestamptz" })
  created_at: Date;
}
