import { Column, Entity } from "typeorm";
import { BaseEntity } from "./base";

@Entity("admins")
export class Admin extends BaseEntity {
  @Column({ type: "varchar", length: 100 })
  username: string;

  @Column({ type: "varchar", length: 255, select: false })
  password?: string;

  @Column({ type: "varchar", length: 255, nullable: true })
  name: string | null;

  @Column({ type: "boolean", default: false })
  is_super: boolean;

  @Column({ type: "boolean", default: true })
  is_active: boolean;

  @Column({ type: "timestamptz", nullable: true })
  last_login_at: Date | null;
}
