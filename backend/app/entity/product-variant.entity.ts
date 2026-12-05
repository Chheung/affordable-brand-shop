import { Column, Entity, JoinColumn, ManyToOne } from "typeorm";
import { BaseEntity } from "./base";
import { Product } from "./product.entity";

@Entity("product_variants")
export class ProductVariant extends BaseEntity {
  @Column({ type: "int" })
  product_id: number;

  @ManyToOne(() => Product, (p) => p.variants, { onDelete: "CASCADE" })
  @JoinColumn({ name: "product_id" })
  product?: Product;

  @Column({ type: "varchar", length: 50 })
  name: string;

  @Column({ type: "varchar", length: 100, nullable: true })
  sku: string | null;

  @Column({ type: "int", default: 0 })
  stock: number;

  @Column({ type: "int", default: 0 })
  sort_order: number;
}
