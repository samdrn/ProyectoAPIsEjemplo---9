import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Medication } from './medication.entity';

@Entity('inventory_movements')
export class InventoryMovement {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Medication, (medication) => medication.movements, {
    eager: true,
  })
  medication: Medication;

  @Column({ type: 'integer' })
  quantity: number;

  @Column()
  reason: string;

  @CreateDateColumn()
  createdAt: Date;
}

