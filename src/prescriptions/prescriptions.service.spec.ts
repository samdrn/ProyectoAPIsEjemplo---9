import {
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { Role } from '../common/enums/role.enum';
import { PrescriptionsService } from './prescriptions.service';

describe('PrescriptionsService', () => {
  const prescriptionsRepository = {
    findOne: jest.fn(),
    create: jest.fn((data) => data),
    save: jest.fn((data) => ({ id: 'prescription-id', ...data })),
  };
  const itemsRepository = {
    create: jest.fn((data) => data),
    save: jest.fn((data) => data),
  };
  const consultationsRepository = {
    findOne: jest.fn(),
  };
  const inventoryService = {
    decreaseStock: jest.fn(),
  };

  const doctorUser = {
    id: 'doctor-id',
    email: 'medico@clinica.test',
    role: Role.Medico,
    fullName: 'Medico',
  };

  let service: PrescriptionsService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new PrescriptionsService(
      prescriptionsRepository as any,
      itemsRepository as any,
      consultationsRepository as any,
      inventoryService as any,
    );
  });

  it('rechaza consulta inexistente', async () => {
    consultationsRepository.findOne.mockResolvedValue(null);

    await expect(
      service.create({ consultationId: 'missing-id', items: [] }, doctorUser),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('rechaza medico que intenta recetar consulta ajena', async () => {
    consultationsRepository.findOne.mockResolvedValue({
      id: 'consultation-id',
      doctor: { id: 'other-doctor-id' },
    });

    await expect(
      service.create({ consultationId: 'consultation-id', items: [] }, doctorUser),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('rechaza receta duplicada para la consulta', async () => {
    consultationsRepository.findOne.mockResolvedValue({
      id: 'consultation-id',
      doctor: { id: 'doctor-id' },
    });
    prescriptionsRepository.findOne.mockResolvedValue({ id: 'existing-id' });

    await expect(
      service.create({ consultationId: 'consultation-id', items: [] }, doctorUser),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('crea receta y descuenta inventario', async () => {
    consultationsRepository.findOne.mockResolvedValue({
      id: 'consultation-id',
      doctor: { id: 'doctor-id' },
    });
    prescriptionsRepository.findOne
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({
        id: 'prescription-id',
        items: [{ id: 'item-id' }],
      });
    inventoryService.decreaseStock.mockResolvedValue({ id: 'medication-id' });

    const result = await service.create(
      {
        consultationId: 'consultation-id',
        items: [
          {
            medicationId: 'medication-id',
            quantity: 5,
            dose: '1 tableta',
            frequency: 'Cada 8 horas',
            duration: '5 dias',
          },
        ],
      },
      doctorUser,
    );

    expect(result).toEqual({
      id: 'prescription-id',
      items: [{ id: 'item-id' }],
    });
    expect(inventoryService.decreaseStock).toHaveBeenCalledWith(
      'medication-id',
      5,
      'Receta de consulta consultation-id',
    );
  });

  it('busca receta por consulta', async () => {
    prescriptionsRepository.findOne.mockResolvedValue({ id: 'prescription-id' });

    await expect(
      service.findByConsultation('consultation-id'),
    ).resolves.toEqual({ id: 'prescription-id' });
  });

  it('rechaza buscar receta inexistente', async () => {
    prescriptionsRepository.findOne.mockResolvedValue(null);

    await expect(
      service.findByConsultation('consultation-id'),
    ).rejects.toBeInstanceOf(NotFoundException);
  });
});

