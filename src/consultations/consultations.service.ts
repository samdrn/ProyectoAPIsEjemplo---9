import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AppointmentsService } from '../appointments/appointments.service';
import { AuthUser } from '../auth/types/auth-user.type';
import { Role } from '../common/enums/role.enum';
import { CreateConsultationDto } from './dto/create-consultation.dto';
import { Consultation } from './entities/consultation.entity';

@Injectable()
export class ConsultationsService {
  constructor(
    @InjectRepository(Consultation)
    private readonly consultationsRepository: Repository<Consultation>,
    private readonly appointmentsService: AppointmentsService,
  ) {}

  async create(createConsultationDto: CreateConsultationDto, user: AuthUser) {
    const appointment = await this.appointmentsService.findConfirmedById(
      createConsultationDto.appointmentId,
    );

    if (user.role === Role.Medico && appointment.doctor.id !== user.id) {
      throw new ForbiddenException('No puede registrar consultas de otro medico');
    }

    const existingConsultation = await this.consultationsRepository.findOne({
      where: { appointment: { id: appointment.id } },
    });

    if (existingConsultation) {
      throw new ConflictException('Esta cita ya tiene una consulta registrada');
    }

    const consultation = this.consultationsRepository.create({
      appointment,
      patient: appointment.patient,
      doctor: appointment.doctor,
      reason: createConsultationDto.reason,
      cie10Code: createConsultationDto.cie10Code.toUpperCase(),
      diagnosis: createConsultationDto.diagnosis,
      notes: createConsultationDto.notes,
      suggestedNextAppointmentAt: createConsultationDto.suggestedNextAppointmentAt
        ? new Date(createConsultationDto.suggestedNextAppointmentAt)
        : undefined,
    });

    const saved = await this.consultationsRepository.save(consultation);
    await this.appointmentsService.markCompleted(appointment.id);
    return saved;
  }

  async findByPatient(patientId: string, user: AuthUser) {
    const where: any = { patient: { id: patientId } };

    if (user.role === Role.Medico) {
      where.doctor = { id: user.id };
    }

    const consultations = await this.consultationsRepository.find({
      where,
      relations: { prescription: { items: { medication: true } } },
      order: { createdAt: 'ASC' },
    });

    if (consultations.length === 0) {
      throw new NotFoundException('No hay consultas para este paciente');
    }

    return consultations;
  }
}

