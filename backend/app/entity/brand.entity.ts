import { Column, Entity, OneToMany } from "typeorm";
import { BaseEntity } from "./base";
import { Product } from "./product.entity";

@Entity("brands")
export class Brand extends BaseEntity {
  @Column({ type: "varchar", length: 100 })
  name: string;

  @Column({ type: "varchar", length: 120 })
  slug: string;

  @Column({ type: "text", nullable: true })
  description: string | null;

  @Column({ type: "varchar", length: 500, nullable: true })
  logo_url: string | null;

  @Column({ type: "int", default: 0 })
  sort_order: number;

  @Column({ type: "boolean", default: true })
  is_active: boolean;

  @OneToMany(() => Product, (p) => p.brand)
  products?: Product[];
}
