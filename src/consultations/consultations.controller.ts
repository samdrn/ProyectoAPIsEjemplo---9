import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthUser } from '../auth/types/auth-user.type';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { ConsultationsService } from './consultations.service';
import { CreateConsultationDto } from './dto/create-consultation.dto';

@ApiTags('consultations')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('consultations')
export class ConsultationsController {
  constructor(private readonly consultationsService: ConsultationsService) {}

  @Post()
  @Roles(Role.Admin, Role.Medico)
  @ApiOperation({ summary: 'Registrar consulta de cita confirmada' })
  create(
    @Body() createConsultationDto: CreateConsultationDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.consultationsService.create(createConsultationDto, user);
  }

  @Get('patient/:patientId')
  @Roles(Role.Admin, Role.Medico, Role.Enfermera)
  @ApiOperation({ summary: 'Listar consultas por paciente' })
  findByPatient(
    @Param('patientId') patientId: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.consultationsService.findByPatient(patientId, user);
  }
}

