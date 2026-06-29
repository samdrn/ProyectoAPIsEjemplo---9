import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, In, Not, Repository } from 'typeorm';
import { AuthUser } from '../auth/types/auth-user.type';
import { AppointmentStatus } from '../common/enums/appointment-status.enum';
import { Role } from '../common/enums/role.enum';
import { Patient } from '../patients/entities/patient.entity';
import { User } from '../users/entities/user.entity';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { UpdateAppointmentStatusDto } from './dto/update-appointment-status.dto';
import { Appointment } from './entities/appointment.entity';

@Injectable()
export class AppointmentsService {
  constructor(
    @InjectRepository(Appointment)
    private readonly appointmentsRepository: Repository<Appointment>,
    @InjectRepository(Patient)
    private readonly patientsRepository: Repository<Patient>,
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {}

  async create(createAppointmentDto: CreateAppointmentDto) {
    const patient = await this.patientsRepository.findOne({
      where: { id: createAppointmentDto.patientId },
    });

    if (!patient) {
      throw new NotFoundException('Paciente no encontrado');
    }

    const doctor = await this.usersRepository.findOne({
      where: { id: createAppointmentDto.doctorId, role: Role.Medico },
    });

    if (!doctor) {
      throw new NotFoundException('Medico no encontrado');
    }

    const scheduledAt = new Date(createAppointmentDto.scheduledAt);
    await this.assertDoctorAvailable(doctor.id, scheduledAt);

    const appointment = this.appointmentsRepository.create({
      patient,
      doctor,
      scheduledAt,
      reason: createAppointmentDto.reason,
      status: AppointmentStatus.Pending,
    });

    return this.appointmentsRepository.save(appointment);
  }

  async findAll(user: AuthUser, from?: string, to?: string) {
    const where: any = {};

    if (user.role === Role.Medico) {
      where.doctor = { id: user.id };
    }

    if (from && to) {
      where.scheduledAt = Between(new Date(from), new Date(to));
    }

    return this.appointmentsRepository.find({
      where,
      order: { scheduledAt: 'ASC' },
    });
  }

  async updateStatus(
    id: string,
    updateStatusDto: UpdateAppointmentStatusDto,
    user: AuthUser,
  ) {
    const appointment = await this.appointmentsRepository.findOne({
      where: { id },
      relations: { doctor: true },
    });

    if (!appointment) {
      throw new NotFoundException('Cita no encontrada');
    }

    if (user.role === Role.Medico && appointment.doctor.id !== user.id) {
      throw new ForbiddenException('No puede modificar citas de otro medico');
    }

    if (
      user.role === Role.Medico &&
      updateStatusDto.status !== AppointmentStatus.Completed
    ) {
      throw new ForbiddenException('El medico solo puede completar su cita');
    }

    appointment.status = updateStatusDto.status;
    appointment.notes = updateStatusDto.notes ?? appointment.notes;
    return this.appointmentsRepository.save(appointment);
  }

  async findConfirmedById(id: string) {
    const appointment = await this.appointmentsRepository.findOne({
      where: { id },
      relations: { patient: true, doctor: true },
    });

    if (!appointment) {
      throw new NotFoundException('Cita no encontrada');
    }

    if (appointment.status !== AppointmentStatus.Confirmed) {
      throw new BadRequestException(
        'No se puede registrar consulta sin cita confirmada previa',
      );
    }

    return appointment;
  }

  async markCompleted(id: string) {
    const appointment = await this.appointmentsRepository.findOne({
      where: { id },
    });

    if (!appointment) {
      throw new NotFoundException('Cita no encontrada');
    }

    appointment.status = AppointmentStatus.Completed;
    return this.appointmentsRepository.save(appointment);
  }

  private async assertDoctorAvailable(doctorId: string, scheduledAt: Date) {
    const existingAppointment = await this.appointmentsRepository.findOne({
      where: {
        doctor: { id: doctorId },
        scheduledAt,
        status: Not(In([AppointmentStatus.Cancelled, AppointmentStatus.Completed])),
      },
    });

    if (existingAppointment) {
      throw new BadRequestException(
        'El medico ya tiene una cita activa en ese horario',
      );
    }
  }
}
