import {
  Column,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Medication } from '../../inventory/entities/medication.entity';
import { Prescription } from './prescription.entity';

@Entity('prescription_items')
export class PrescriptionItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Prescription, (prescription) => prescription.items)
  prescription: Prescription;

  @ManyToOne(() => Medication, (medication) => medication.prescriptionItems, {
    eager: true,
  })
  medication: Medication;

  @Column({ type: 'integer' })
  quantity: number;

  @Column()
  dose: string;

  @Column()
  frequency: string;

  @Column()
  duration: string;
}

