import {
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { AppointmentStatus } from '../common/enums/appointment-status.enum';
import { Role } from '../common/enums/role.enum';
import { AppointmentsService } from '../appointments/appointments.service';
import { Consultation } from './entities/consultation.entity';
import { ConsultationsService } from './consultations.service';

describe('ConsultationsService', () => {
  const consultationsRepository = {
    findOne: jest.fn(),
    create: jest.fn((data) => data),
    save: jest.fn((data) => ({ id: 'consultation-id', ...data })),
    find: jest.fn(),
  };

  const appointmentsService = {
    findConfirmedById: jest.fn(),
    markCompleted: jest.fn(),
  };

  let service: ConsultationsService;

  beforeEach(async () => {
    jest.clearAllMocks();

    const moduleRef = await Test.createTestingModule({
      providers: [
        ConsultationsService,
        {
          provide: getRepositoryToken(Consultation),
          useValue: consultationsRepository,
        },
        { provide: AppointmentsService, useValue: appointmentsService },
      ],
    }).compile();

    service = moduleRef.get(ConsultationsService);
  });

  it('evita registrar dos consultas en la misma cita', async () => {
    appointmentsService.findConfirmedById.mockResolvedValue({
      id: 'appointment-id',
      status: AppointmentStatus.Confirmed,
      patient: { id: 'patient-id' },
      doctor: { id: 'doctor-id' },
    });
    consultationsRepository.findOne.mockResolvedValue({ id: 'existing-id' });

    await expect(
      service.create(
        {
          appointmentId: 'appointment-id',
          reason: 'Control',
          cie10Code: 'J02.9',
          diagnosis: 'Faringitis',
          notes: 'Reposo',
        },
        {
          id: 'doctor-id',
          email: 'medico@clinica.test',
          role: Role.Medico,
          fullName: 'Medico',
        },
      ),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('crea consulta, normaliza CIE-10 y completa la cita', async () => {
    appointmentsService.findConfirmedById.mockResolvedValue({
      id: 'appointment-id',
      status: AppointmentStatus.Confirmed,
      patient: { id: 'patient-id' },
      doctor: { id: 'doctor-id' },
    });
    consultationsRepository.findOne.mockResolvedValue(null);

    const result = await service.create(
      {
        appointmentId: 'appointment-id',
        reason: 'Control',
        cie10Code: 'j02.9',
        diagnosis: 'Faringitis',
        notes: 'Reposo',
        suggestedNextAppointmentAt: '2026-07-15T15:00:00.000Z',
      },
      {
        id: 'doctor-id',
        email: 'medico@clinica.test',
        role: Role.Medico,
        fullName: 'Medico',
      },
    );

    expect(result).toMatchObject({
      id: 'consultation-id',
      cie10Code: 'J02.9',
    });
    expect(appointmentsService.markCompleted).toHaveBeenCalledWith(
      'appointment-id',
    );
  });

  it('rechaza que medico registre consulta ajena', async () => {
    appointmentsService.findConfirmedById.mockResolvedValue({
      id: 'appointment-id',
      status: AppointmentStatus.Confirmed,
      patient: { id: 'patient-id' },
      doctor: { id: 'other-doctor-id' },
    });

    await expect(
      service.create(
        {
          appointmentId: 'appointment-id',
          reason: 'Control',
          cie10Code: 'J02.9',
          diagnosis: 'Faringitis',
          notes: 'Reposo',
        },
        {
          id: 'doctor-id',
          email: 'medico@clinica.test',
          role: Role.Medico,
          fullName: 'Medico',
        },
      ),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('filtra consultas por paciente y medico autenticado', async () => {
    consultationsRepository.find.mockResolvedValue([{ id: 'consultation-id' }]);

    const result = await service.findByPatient('patient-id', {
      id: 'doctor-id',
      email: 'medico@clinica.test',
      role: Role.Medico,
      fullName: 'Medico',
    });

    expect(result).toEqual([{ id: 'consultation-id' }]);
    expect(consultationsRepository.find).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          patient: { id: 'patient-id' },
          doctor: { id: 'doctor-id' },
        },
      }),
    );
  });

  it('rechaza paciente sin consultas registradas', async () => {
    consultationsRepository.find.mockResolvedValue([]);

    await expect(
      service.findByPatient('patient-id', {
        id: 'admin-id',
        email: 'admin@clinica.test',
        role: Role.Admin,
        fullName: 'Admin',
      }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });
});
