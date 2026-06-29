import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { AdjustStockDto } from './dto/adjust-stock.dto';
import { CreateMedicationDto } from './dto/create-medication.dto';
import { InventoryService } from './inventory.service';

@ApiTags('inventory')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('inventory')
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  @Post('medications')
  @Roles(Role.Admin, Role.Enfermera)
  @ApiOperation({ summary: 'Crear medicamento o insumo' })
  createMedication(@Body() createMedicationDto: CreateMedicationDto) {
    return this.inventoryService.createMedication(createMedicationDto);
  }

  @Get('medications')
  @Roles(Role.Admin, Role.Medico, Role.Enfermera)
  @ApiOperation({ summary: 'Listar medicamentos e insumos' })
  findAllMedications() {
    return this.inventoryService.findAllMedications();
  }

  @Post('medications/:id/stock')
  @Roles(Role.Admin, Role.Enfermera)
  @ApiOperation({ summary: 'Aumentar stock' })
  increaseStock(@Param('id') id: string, @Body() adjustStockDto: AdjustStockDto) {
    return this.inventoryService.increaseStock(id, adjustStockDto);
  }

  @Get('alerts')
  @Roles(Role.Admin, Role.Enfermera)
  @ApiOperation({ summary: 'Medicamentos bajo stock minimo' })
  findStockAlerts() {
    return this.inventoryService.findStockAlerts();
  }
}

