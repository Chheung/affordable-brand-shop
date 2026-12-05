import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity("seeds")
export class Seed {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "varchar", length: 255 })
  name: string;
}
