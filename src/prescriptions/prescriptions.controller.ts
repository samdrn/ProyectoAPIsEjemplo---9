import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthUser } from '../auth/types/auth-user.type';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { CreatePrescriptionDto } from './dto/create-prescription.dto';
import { PrescriptionsService } from './prescriptions.service';

@ApiTags('prescriptions')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('prescriptions')
export class PrescriptionsController {
  constructor(private readonly prescriptionsService: PrescriptionsService) {}

  @Post()
  @Roles(Role.Admin, Role.Medico)
  @ApiOperation({ summary: 'Crear receta asociada a una consulta' })
  create(
    @Body() createPrescriptionDto: CreatePrescriptionDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.prescriptionsService.create(createPrescriptionDto, user);
  }

  @Get('consultation/:consultationId')
  @Roles(Role.Admin, Role.Medico, Role.Enfermera)
  @ApiOperation({ summary: 'Ver receta por consulta' })
  findByConsultation(@Param('consultationId') consultationId: string) {
    return this.prescriptionsService.findByConsultation(consultationId);
  }
}

