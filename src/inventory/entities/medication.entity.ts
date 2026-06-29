import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { PrescriptionItem } from '../../prescriptions/entities/prescription-item.entity';
import { InventoryMovement } from './inventory-movement.entity';

@Entity('medications')
export class Medication {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  name: string;

  @Column({ default: 'medicamento' })
  type: string;

  @Column()
  unit: string;

  @Column({ type: 'integer', default: 0 })
  stock: number;

  @Column({ type: 'integer', default: 0 })
  minStock: number;

  @Column({ default: true })
  isActive: boolean;

  @OneToMany(() => InventoryMovement, (movement) => movement.medication)
  movements: InventoryMovement[];

  @OneToMany(() => PrescriptionItem, (item) => item.medication)
  prescriptionItems: PrescriptionItem[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

