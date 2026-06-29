import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString } from 'class-validator';
import { AppointmentStatus } from '../../common/enums/appointment-status.enum';

export class UpdateAppointmentStatusDto {
  @ApiProperty({ enum: AppointmentStatus, example: AppointmentStatus.Confirmed })
  @IsEnum(AppointmentStatus)
  status: AppointmentStatus;

  @ApiProperty({ required: false, example: 'Paciente confirmo por telefono' })
  @IsOptional()
  @IsString()
  notes?: string;
}

