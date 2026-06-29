import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { AppointmentStatus } from '../common/enums/appointment-status.enum';
import { Role } from '../common/enums/role.enum';
import { Patient } from '../patients/entities/patient.entity';
import { User } from '../users/entities/user.entity';
import { AppointmentsService } from './appointments.service';
import { Appointment } from './entities/appointment.entity';

describe('AppointmentsService', () => {
  const appointmentRepository = {
    findOne: jest.fn(),
    create: jest.fn((data) => data),
    save: jest.fn((data) => ({ id: 'appointment-id', ...data })),
    find: jest.fn(),
  };

  const patientRepository = {
    findOne: jest.fn(),
  };

  const usersRepository = {
    findOne: jest.fn(),
  };

  let service: AppointmentsService;

  beforeEach(async () => {
    jest.clearAllMocks();

    const moduleRef = await Test.createTestingModule({
      providers: [
        AppointmentsService,
        { provide: getRepositoryToken(Appointment), useValue: appointmentRepository },
        { provide: getRepositoryToken(Patient), useValue: patientRepository },
        { provide: getRepositoryToken(User), useValue: usersRepository },
      ],
    }).compile();

    service = moduleRef.get(AppointmentsService);
  });

  it('rechaza crear dos citas activas para el mismo medico en el mismo horario', async () => {
    patientRepository.findOne.mockResolvedValue({ id: 'patient-id' });
    usersRepository.findOne.mockResolvedValue({
      id: 'doctor-id',
      role: Role.Medico,
    });
    appointmentRepository.findOne.mockResolvedValue({
      id: 'existing-id',
      status: AppointmentStatus.Confirmed,
    });

    await expect(
      service.create({
        patientId: 'patient-id',
        doctorId: 'doctor-id',
        scheduledAt: '2026-07-02T15:00:00.000Z',
        reason: 'Control',
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('crea cita cuando paciente, medico y horario son validos', async () => {
    patientRepository.findOne.mockResolvedValue({ id: 'patient-id' });
    usersRepository.findOne.mockResolvedValue({
      id: 'doctor-id',
      role: Role.Medico,
    });
    appointmentRepository.findOne.mockResolvedValue(null);

    const result = await service.create({
      patientId: 'patient-id',
      doctorId: 'doctor-id',
      scheduledAt: '2026-07-02T15:00:00.000Z',
      reason: 'Control',
    });

    expect(result).toMatchObject({
      id: 'appointment-id',
      status: AppointmentStatus.Pending,
      reason: 'Control',
    });
  });

  it('rechaza crear cita con paciente inexistente', async () => {
    patientRepository.findOne.mockResolvedValue(null);

    await expect(
      service.create({
        patientId: 'missing-id',
        doctorId: 'doctor-id',
        scheduledAt: '2026-07-02T15:00:00.000Z',
        reason: 'Control',
      }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('filtra agenda del medico autenticado', async () => {
    appointmentRepository.find.mockResolvedValue([{ id: 'appointment-id' }]);

    const result = await service.findAll(
      {
        id: 'doctor-id',
        email: 'medico@clinica.test',
        role: Role.Medico,
        fullName: 'Medico',
      },
      '2026-07-01T00:00:00.000Z',
      '2026-07-31T23:59:59.000Z',
    );

    expect(result).toEqual([{ id: 'appointment-id' }]);
    expect(appointmentRepository.find).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          doctor: { id: 'doctor-id' },
          scheduledAt: expect.anything(),
        }),
      }),
    );
  });

  it('rechaza cambiar estado de cita inexistente', async () => {
    appointmentRepository.findOne.mockResolvedValue(null);

    await expect(
      service.updateStatus(
        'missing-id',
        { status: AppointmentStatus.Confirmed },
        {
          id: 'admin-id',
          email: 'admin@clinica.test',
          role: Role.Admin,
          fullName: 'Admin',
        },
      ),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('rechaza que medico modifique cita de otro medico', async () => {
    appointmentRepository.findOne.mockResolvedValue({
      id: 'appointment-id',
      doctor: { id: 'other-doctor-id' },
    });

    await expect(
      service.updateStatus(
        'appointment-id',
        { status: AppointmentStatus.Completed },
        {
          id: 'doctor-id',
          email: 'medico@clinica.test',
          role: Role.Medico,
          fullName: 'Medico',
        },
      ),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('rechaza que medico confirme cita en lugar de completarla', async () => {
    appointmentRepository.findOne.mockResolvedValue({
      id: 'appointment-id',
      doctor: { id: 'doctor-id' },
    });

    await expect(
      service.updateStatus(
        'appointment-id',
        { status: AppointmentStatus.Confirmed },
        {
          id: 'doctor-id',
          email: 'medico@clinica.test',
          role: Role.Medico,
          fullName: 'Medico',
        },
      ),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('actualiza estado de cita con notas', async () => {
    appointmentRepository.findOne.mockResolvedValue({
      id: 'appointment-id',
      doctor: { id: 'doctor-id' },
      notes: null,
    });

    const result = await service.updateStatus(
      'appointment-id',
      { status: AppointmentStatus.Confirmed, notes: 'Confirmo por telefono' },
      {
        id: 'admin-id',
        email: 'admin@clinica.test',
        role: Role.Admin,
        fullName: 'Admin',
      },
    );

    expect(result).toMatchObject({
      status: AppointmentStatus.Confirmed,
      notes: 'Confirmo por telefono',
    });
  });

  it('devuelve cita confirmada para consulta', async () => {
    appointmentRepository.findOne.mockResolvedValue({
      id: 'appointment-id',
      status: AppointmentStatus.Confirmed,
    });

    await expect(service.findConfirmedById('appointment-id')).resolves.toEqual({
      id: 'appointment-id',
      status: AppointmentStatus.Confirmed,
    });
  });

  it('rechaza cita no confirmada para consulta', async () => {
    appointmentRepository.findOne.mockResolvedValue({
      id: 'appointment-id',
      status: AppointmentStatus.Pending,
    });

    await expect(
      service.findConfirmedById('appointment-id'),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('marca una cita confirmada como completada al terminar consulta', async () => {
    appointmentRepository.findOne.mockResolvedValue({
      id: 'appointment-id',
      status: AppointmentStatus.Confirmed,
    });

    const result = await service.markCompleted('appointment-id');

    expect(result.status).toBe(AppointmentStatus.Completed);
    expect(appointmentRepository.save).toHaveBeenCalledWith(
      expect.objectContaining({ status: AppointmentStatus.Completed }),
    );
  });

  it('rechaza completar cita inexistente', async () => {
    appointmentRepository.findOne.mockResolvedValue(null);

    await expect(service.markCompleted('missing-id')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });
});
