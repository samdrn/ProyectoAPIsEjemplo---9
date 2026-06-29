import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Appointment } from '../../appointments/entities/appointment.entity';
import { Patient } from '../../patients/entities/patient.entity';
import { Prescription } from '../../prescriptions/entities/prescription.entity';
import { User } from '../../users/entities/user.entity';

@Entity('consultations')
export class Consultation {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Patient, (patient) => patient.consultations, {
    eager: true,
  })
  patient: Patient;

  @ManyToOne(() => User, (doctor) => doctor.consultations, {
    eager: true,
  })
  doctor: User;

  @OneToOne(() => Appointment, { eager: true })
  @JoinColumn()
  appointment: Appointment;

  @Column({ type: 'text' })
  reason: string;

  @Column()
  cie10Code: string;

  @Column({ type: 'text' })
  diagnosis: string;

  @Column({ type: 'text' })
  notes: string;

  @Column({ type: 'timestamptz', nullable: true })
  suggestedNextAppointmentAt?: Date;

  @OneToOne(() => Prescription, (prescription) => prescription.consultation)
  prescription?: Prescription;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
