import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { InventoryService } from './inventory.service';

describe('InventoryService', () => {
  const medicationsRepository = {
    findOne: jest.fn(),
    create: jest.fn((data) => data),
    save: jest.fn((data) => ({ id: data.id ?? 'medication-id', ...data })),
    find: jest.fn(),
  };
  const movementsRepository = {
    create: jest.fn((data) => data),
    save: jest.fn((data) => ({ id: 'movement-id', ...data })),
  };

  let service: InventoryService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new InventoryService(
      medicationsRepository as any,
      movementsRepository as any,
    );
  });

  it('crea medicamento y registra inventario inicial', async () => {
    medicationsRepository.findOne.mockResolvedValue(null);

    const result = await service.createMedication({
      name: 'Acetaminofen 500mg',
      type: 'medicamento',
      unit: 'tabletas',
      stock: 100,
      minStock: 20,
    });

    expect(result.stock).toBe(100);
    expect(movementsRepository.save).toHaveBeenCalledWith(
      expect.objectContaining({ quantity: 100 }),
    );
  });

  it('rechaza medicamento duplicado', async () => {
    medicationsRepository.findOne.mockResolvedValue({ id: 'medication-id' });

    await expect(
      service.createMedication({
        name: 'Acetaminofen 500mg',
        type: 'medicamento',
        unit: 'tabletas',
        stock: 100,
        minStock: 20,
      }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('filtra alertas de stock minimo', async () => {
    medicationsRepository.find.mockResolvedValue([
      { id: 'low-id', stock: 5, minStock: 10 },
      { id: 'ok-id', stock: 30, minStock: 10 },
    ]);

    const result = await service.findStockAlerts();

    expect(result).toEqual([{ id: 'low-id', stock: 5, minStock: 10 }]);
  });

  it('aumenta stock y registra movimiento', async () => {
    medicationsRepository.findOne.mockResolvedValue({
      id: 'medication-id',
      stock: 10,
    });

    const result = await service.increaseStock('medication-id', {
      quantity: 5,
      reason: 'Compra',
    });

    expect(result.stock).toBe(15);
    expect(movementsRepository.save).toHaveBeenCalledWith(
      expect.objectContaining({ quantity: 5, reason: 'Compra' }),
    );
  });

  it('descuenta stock para receta', async () => {
    medicationsRepository.findOne.mockResolvedValue({
      id: 'medication-id',
      stock: 10,
    });

    const result = await service.decreaseStock('medication-id', 3, 'Receta');

    expect(result.stock).toBe(7);
    expect(movementsRepository.save).toHaveBeenCalledWith(
      expect.objectContaining({ quantity: -3, reason: 'Receta' }),
    );
  });

  it('rechaza descuento con stock insuficiente', async () => {
    medicationsRepository.findOne.mockResolvedValue({
      id: 'medication-id',
      stock: 2,
    });

    await expect(
      service.decreaseStock('medication-id', 3, 'Receta'),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('rechaza medicamento inexistente', async () => {
    medicationsRepository.findOne.mockResolvedValue(null);

    await expect(
      service.findMedicationOrFail('missing-id'),
    ).rejects.toBeInstanceOf(NotFoundException);
  });
});

