import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuthUser } from '../auth/types/auth-user.type';
import { Role } from '../common/enums/role.enum';
import { Consultation } from '../consultations/entities/consultation.entity';
import { InventoryService } from '../inventory/inventory.service';
import { CreatePrescriptionDto } from './dto/create-prescription.dto';
import { PrescriptionItem } from './entities/prescription-item.entity';
import { Prescription } from './entities/prescription.entity';

@Injectable()
export class PrescriptionsService {
  constructor(
    @InjectRepository(Prescription)
    private readonly prescriptionsRepository: Repository<Prescription>,
    @InjectRepository(PrescriptionItem)
    private readonly itemsRepository: Repository<PrescriptionItem>,
    @InjectRepository(Consultation)
    private readonly consultationsRepository: Repository<Consultation>,
    private readonly inventoryService: InventoryService,
  ) {}

  async create(createPrescriptionDto: CreatePrescriptionDto, user: AuthUser) {
    const consultation = await this.consultationsRepository.findOne({
      where: { id: createPrescriptionDto.consultationId },
      relations: { doctor: true },
    });

    if (!consultation) {
      throw new NotFoundException('Consulta no encontrada');
    }

    if (user.role === Role.Medico && consultation.doctor.id !== user.id) {
      throw new ForbiddenException('No puede recetar en consultas de otro medico');
    }

    const existingPrescription = await this.prescriptionsRepository.findOne({
      where: { consultation: { id: consultation.id } },
    });

    if (existingPrescription) {
      throw new ConflictException('La consulta ya tiene receta');
    }

    const prescription = this.prescriptionsRepository.create({
      consultation,
      items: [],
    });

    const savedPrescription = await this.prescriptionsRepository.save(prescription);

    const items: PrescriptionItem[] = [];

    for (const itemDto of createPrescriptionDto.items) {
      const medication = await this.inventoryService.decreaseStock(
        itemDto.medicationId,
        itemDto.quantity,
        `Receta de consulta ${consultation.id}`,
      );

      items.push(
        this.itemsRepository.create({
          prescription: savedPrescription,
          medication,
          quantity: itemDto.quantity,
          dose: itemDto.dose,
          frequency: itemDto.frequency,
          duration: itemDto.duration,
        }),
      );
    }

    await this.itemsRepository.save(items);

    return this.prescriptionsRepository.findOne({
      where: { id: savedPrescription.id },
      relations: { items: { medication: true }, consultation: true },
    });
  }

  async findByConsultation(consultationId: string) {
    const prescription = await this.prescriptionsRepository.findOne({
      where: { consultation: { id: consultationId } },
      relations: { items: { medication: true }, consultation: true },
    });

    if (!prescription) {
      throw new NotFoundException('Receta no encontrada');
    }

    return prescription;
  }
}

