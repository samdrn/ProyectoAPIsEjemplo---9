import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { AuthUser } from '../auth/types/auth-user.type';
import { AppointmentStatus } from '../common/enums/appointment-status.enum';
import { Role } from '../common/enums/role.enum';
import { Appointment } from '../appointments/entities/appointment.entity';
import { Consultation } from '../consultations/entities/consultation.entity';
import { CreatePatientDto } from './dto/create-patient.dto';
import { UpdatePatientDto } from './dto/update-patient.dto';
import { Patient } from './entities/patient.entity';

@Injectable()
export class PatientsService {
  constructor(
    @InjectRepository(Patient)
    private readonly patientsRepository: Repository<Patient>,
    @InjectRepository(Appointment)
    private readonly appointmentsRepository: Repository<Appointment>,
    @InjectRepository(Consultation)
    private readonly consultationsRepository: Repository<Consultation>,
  ) {}

  async create(createPatientDto: CreatePatientDto) {
    const existingPatient = await this.patientsRepository.findOne({
      where: { documentNumber: createPatientDto.documentNumber },
    });

    if (existingPatient) {
      throw new ConflictException('Ya existe un paciente con ese documento');
    }

    const patient = this.patientsRepository.create(createPatientDto);
    return this.patientsRepository.save(patient);
  }

  async findAll(user: AuthUser) {
    if (user.role !== Role.Medico) {
      return this.patientsRepository.find({ order: { lastName: 'ASC' } });
    }

    const appointments = await this.appointmentsRepository.find({
      where: {
        doctor: { id: user.id },
        status: In([AppointmentStatus.Confirmed, AppointmentStatus.Completed]),
      },
      relations: { patient: true },
    });

    const patientIds = [...new Set(appointments.map((item) => item.patient.id))];

    if (patientIds.length === 0) {
      return [];
    }

    return this.patientsRepository.find({
      where: { id: In(patientIds) },
      order: { lastName: 'ASC' },
    });
  }

  async findOneForUser(id: string, user: AuthUser) {
    const patient = await this.patientsRepository.findOne({ where: { id } });

    if (!patient) {
      throw new NotFoundException('Paciente no encontrado');
    }

    await this.assertCanAccessClinicalRecord(id, user);
    return patient;
  }

  async update(id: string, updatePatientDto: UpdatePatientDto) {
    const patient = await this.patientsRepository.findOne({ where: { id } });

    if (!patient) {
      throw new NotFoundException('Paciente no encontrado');
    }

    Object.assign(patient, updatePatientDto);
    return this.patientsRepository.save(patient);
  }

  async getClinicalHistory(id: string, user: AuthUser) {
    const patient = await this.findOneForUser(id, user);
    const consultations = await this.consultationsRepository.find({
      where: { patient: { id } },
      relations: {
        doctor: true,
        appointment: true,
        prescription: { items: { medication: true } },
      },
      order: { createdAt: 'ASC' },
    });

    return {
      patient,
      timeline: consultations.map((consultation) => ({
        consultationId: consultation.id,
        date: consultation.createdAt,
        doctor: consultation.doctor.fullName,
        reason: consultation.reason,
        cie10Code: consultation.cie10Code,
        diagnosis: consultation.diagnosis,
        notes: consultation.notes,
        suggestedNextAppointmentAt: consultation.suggestedNextAppointmentAt,
        prescription: consultation.prescription ?? null,
      })),
    };
  }

  async assertCanAccessClinicalRecord(patientId: string, user: AuthUser) {
    if (user.role !== Role.Medico) {
      return;
    }

    const appointment = await this.appointmentsRepository.findOne({
      where: {
        patient: { id: patientId },
        doctor: { id: user.id },
        status: In([AppointmentStatus.Confirmed, AppointmentStatus.Completed]),
      },
    });

    if (!appointment) {
      throw new ForbiddenException(
        'El medico solo puede ver expedientes de pacientes con cita confirmada o completada',
      );
    }
  }
}

