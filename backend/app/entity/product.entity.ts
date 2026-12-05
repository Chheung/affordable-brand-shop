import { Column, Entity, JoinColumn, ManyToOne, OneToMany } from "typeorm";
import { BaseSoftDeleteEntity } from "./base";
import { Brand } from "./brand.entity";
import { Category } from "./category.entity";
import { ProductVariant } from "./product-variant.entity";

@Entity("products")
export class Product extends BaseSoftDeleteEntity {
  @Column({ type: "varchar", length: 255 })
  name: string;

  @Column({ type: "varchar", length: 280 })
  slug: string;

  @Column({ type: "text", nullable: true })
  description: string | null;

  @Column({ type: "int", nullable: true })
  brand_id: number | null;

  @ManyToOne(() => Brand, (b) => b.products, { onDelete: "SET NULL" })
  @JoinColumn({ name: "brand_id" })
  brand?: Brand | null;

  @Column({ type: "int", nullable: true })
  category_id: number | null;

  @ManyToOne(() => Category, (c) => c.products, { onDelete: "SET NULL" })
  @JoinColumn({ name: "category_id" })
  category?: Category | null;

  @Column({ type: "numeric", precision: 12, scale: 2 })
  price: number;

  @Column({ type: "numeric", precision: 12, scale: 2, nullable: true })
  compare_at_price: number | null;

  @Column({ type: "jsonb", default: () => "'[]'::jsonb" })
  images: string[];

  @Column({ type: "boolean", default: true })
  is_active: boolean;

  @Column({ type: "boolean", default: false })
  is_featured: boolean;

  @Column({ type: "int", default: 0 })
  sold_count: number;

  @OneToMany(() => ProductVariant, (v) => v.product)
  variants?: ProductVariant[];
}
