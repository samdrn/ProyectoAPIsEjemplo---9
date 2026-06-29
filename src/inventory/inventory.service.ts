import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AdjustStockDto } from './dto/adjust-stock.dto';
import { CreateMedicationDto } from './dto/create-medication.dto';
import { InventoryMovement } from './entities/inventory-movement.entity';
import { Medication } from './entities/medication.entity';

@Injectable()
export class InventoryService {
  constructor(
    @InjectRepository(Medication)
    private readonly medicationsRepository: Repository<Medication>,
    @InjectRepository(InventoryMovement)
    private readonly movementsRepository: Repository<InventoryMovement>,
  ) {}

  async createMedication(createMedicationDto: CreateMedicationDto) {
    const existingMedication = await this.medicationsRepository.findOne({
      where: { name: createMedicationDto.name },
    });

    if (existingMedication) {
      throw new ConflictException('Ya existe un medicamento con ese nombre');
    }

    const medication = this.medicationsRepository.create({
      ...createMedicationDto,
      isActive: createMedicationDto.isActive ?? true,
    });

    const saved = await this.medicationsRepository.save(medication);

    if (saved.stock > 0) {
      await this.recordMovement(saved, saved.stock, 'Inventario inicial');
    }

    return saved;
  }

  findAllMedications() {
    return this.medicationsRepository.find({
      order: { name: 'ASC' },
    });
  }

  async findStockAlerts() {
    const medications = await this.medicationsRepository.find({
      where: { isActive: true },
      order: { stock: 'ASC' },
    });

    return medications.filter((medication) => medication.stock <= medication.minStock);
  }

  async increaseStock(id: string, adjustStockDto: AdjustStockDto) {
    const medication = await this.findMedicationOrFail(id);
    medication.stock += adjustStockDto.quantity;
    const saved = await this.medicationsRepository.save(medication);
    await this.recordMovement(saved, adjustStockDto.quantity, adjustStockDto.reason);
    return saved;
  }

  async decreaseStock(id: string, quantity: number, reason: string) {
    const medication = await this.findMedicationOrFail(id);

    if (medication.stock < quantity) {
      throw new BadRequestException('Stock insuficiente para la receta');
    }

    medication.stock -= quantity;
    const saved = await this.medicationsRepository.save(medication);
    await this.recordMovement(saved, -quantity, reason);
    return saved;
  }

  async findMedicationOrFail(id: string) {
    const medication = await this.medicationsRepository.findOne({ where: { id } });

    if (!medication) {
      throw new NotFoundException('Medicamento no encontrado');
    }

    return medication;
  }

  private recordMovement(
    medication: Medication,
    quantity: number,
    reason: string,
  ) {
    const movement = this.movementsRepository.create({
      medication,
      quantity,
      reason,
    });

    return this.movementsRepository.save(movement);
  }
}
