import { Column, Entity, OneToMany } from "typeorm";
import { BaseEntity } from "./base";
import { Order } from "./order.entity";

@Entity("customers")
export class Customer extends BaseEntity {
  @Column({ type: "varchar", length: 255 })
  name: string;

  @Column({ type: "varchar", length: 255 })
  email: string;

  @Column({ type: "varchar", length: 50, nullable: true })
  phone: string | null;

  @Column({ type: "varchar", length: 255, select: false })
  password?: string;

  @Column({ type: "text", nullable: true })
  address: string | null;

  @Column({ type: "varchar", length: 100, nullable: true })
  city: string | null;

  @Column({ type: "boolean", default: true })
  is_active: boolean;

  @OneToMany(() => Order, (o) => o.customer)
  orders?: Order[];
}
