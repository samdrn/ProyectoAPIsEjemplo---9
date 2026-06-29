import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { AuthUser } from '../auth/types/auth-user.type';
import { CreatePatientDto } from './dto/create-patient.dto';
import { UpdatePatientDto } from './dto/update-patient.dto';
import { PatientsService } from './patients.service';

@ApiTags('patients')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('patients')
export class PatientsController {
  constructor(private readonly patientsService: PatientsService) {}

  @Post()
  @Roles(Role.Admin, Role.Enfermera, Role.Recepcion)
  @ApiOperation({ summary: 'Crear paciente' })
  create(@Body() createPatientDto: CreatePatientDto) {
    return this.patientsService.create(createPatientDto);
  }

  @Get()
  @Roles(Role.Admin, Role.Medico, Role.Enfermera, Role.Recepcion)
  @ApiOperation({ summary: 'Listar pacientes segun permisos del rol' })
  findAll(@CurrentUser() user: AuthUser) {
    return this.patientsService.findAll(user);
  }

  @Get(':id')
  @Roles(Role.Admin, Role.Medico, Role.Enfermera)
  @ApiOperation({ summary: 'Ver paciente con reglas de expediente clinico' })
  findOne(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.patientsService.findOneForUser(id, user);
  }

  @Get(':id/clinical-history')
  @Roles(Role.Admin, Role.Medico, Role.Enfermera)
  @ApiOperation({ summary: 'Ver historial clinico cronologico' })
  getClinicalHistory(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.patientsService.getClinicalHistory(id, user);
  }

  @Patch(':id')
  @Roles(Role.Admin, Role.Enfermera, Role.Recepcion)
  @ApiOperation({ summary: 'Actualizar paciente' })
  update(@Param('id') id: string, @Body() updatePatientDto: UpdatePatientDto) {
    return this.patientsService.update(id, updatePatientDto);
  }
}

