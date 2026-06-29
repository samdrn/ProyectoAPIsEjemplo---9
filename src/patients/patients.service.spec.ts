import {
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { AppointmentStatus } from '../common/enums/appointment-status.enum';
import { Role } from '../common/enums/role.enum';
import { PatientsService } from './patients.service';

describe('PatientsService', () => {
  const patientsRepository = {
    findOne: jest.fn(),
    create: jest.fn((data) => data),
    save: jest.fn((data) => ({ id: data.id ?? 'patient-id', ...data })),
    find: jest.fn(),
  };
  const appointmentsRepository = {
    findOne: jest.fn(),
    find: jest.fn(),
  };
  const consultationsRepository = {
    find: jest.fn(),
  };

  const adminUser = {
    id: 'admin-id',
    email: 'admin@clinica.test',
    role: Role.Admin,
    fullName: 'Admin',
  };
  const doctorUser = {
    id: 'doctor-id',
    email: 'medico@clinica.test',
    role: Role.Medico,
    fullName: 'Medico',
  };

  let service: PatientsService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new PatientsService(
      patientsRepository as any,
      appointmentsRepository as any,
      consultationsRepository as any,
    );
  });

  it('crea paciente cuando el documento no existe', async () => {
    patientsRepository.findOne.mockResolvedValue(null);

    const result = await service.create({
      documentNumber: '0614',
      firstName: 'Carlos',
      lastName: 'Hernandez',
      birthDate: '1995-04-16',
      gender: 'masculino',
      phone: '7777-1234',
      address: 'San Salvador',
    });

    expect(result.id).toBe('patient-id');
  });

  it('rechaza documento duplicado', async () => {
    patientsRepository.findOne.mockResolvedValue({ id: 'patient-id' });

    await expect(
      service.create({
        documentNumber: '0614',
        firstName: 'Carlos',
        lastName: 'Hernandez',
        birthDate: '1995-04-16',
        gender: 'masculino',
        phone: '7777-1234',
        address: 'San Salvador',
      }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('admin lista todos los pacientes', async () => {
    patientsRepository.find.mockResolvedValue([{ id: 'patient-id' }]);

    const result = await service.findAll(adminUser);

    expect(result).toEqual([{ id: 'patient-id' }]);
  });

  it('medico lista solo pacientes con cita confirmada o completada', async () => {
    appointmentsRepository.find.mockResolvedValue([
      { patient: { id: 'patient-id' } },
      { patient: { id: 'patient-id' } },
    ]);
    patientsRepository.find.mockResolvedValue([{ id: 'patient-id' }]);

    const result = await service.findAll(doctorUser);

    expect(result).toEqual([{ id: 'patient-id' }]);
    expect(appointmentsRepository.find).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          doctor: { id: 'doctor-id' },
          status: expect.anything(),
        }),
      }),
    );
  });

  it('medico sin citas no ve pacientes', async () => {
    appointmentsRepository.find.mockResolvedValue([]);

    await expect(service.findAll(doctorUser)).resolves.toEqual([]);
  });

  it('rechaza expediente inexistente', async () => {
    patientsRepository.findOne.mockResolvedValue(null);

    await expect(
      service.findOneForUser('missing-id', adminUser),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('rechaza expediente para medico sin cita', async () => {
    patientsRepository.findOne.mockResolvedValue({ id: 'patient-id' });
    appointmentsRepository.findOne.mockResolvedValue(null);

    await expect(
      service.findOneForUser('patient-id', doctorUser),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('devuelve historial clinico cronologico', async () => {
    patientsRepository.findOne.mockResolvedValue({ id: 'patient-id' });
    consultationsRepository.find.mockResolvedValue([
      {
        id: 'consultation-id',
        createdAt: new Date('2026-07-02T15:00:00.000Z'),
        doctor: { fullName: 'Dr. Mario' },
        reason: 'Control',
        cie10Code: 'J02.9',
        diagnosis: 'Faringitis',
        notes: 'Reposo',
        suggestedNextAppointmentAt: null,
        prescription: null,
      },
    ]);

    const result = await service.getClinicalHistory('patient-id', adminUser);

    expect(result.timeline).toHaveLength(1);
    expect(result.timeline[0]).toMatchObject({
      consultationId: 'consultation-id',
      doctor: 'Dr. Mario',
      cie10Code: 'J02.9',
    });
  });

  it('permite actualizar paciente existente', async () => {
    patientsRepository.findOne.mockResolvedValue({
      id: 'patient-id',
      firstName: 'Carlos',
    });

    const result = await service.update('patient-id', { phone: '7777-9999' });

    expect(result.phone).toBe('7777-9999');
  });
});

