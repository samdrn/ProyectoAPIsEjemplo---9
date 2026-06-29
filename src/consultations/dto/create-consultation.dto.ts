import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsOptional, IsString, Matches } from 'class-validator';

export class CreateConsultationDto {
  @ApiProperty()
  @IsString()
  appointmentId: string;

  @ApiProperty({ example: 'Dolor de garganta y fiebre' })
  @IsString()
  reason: string;

  @ApiProperty({ example: 'J02.9' })
  @IsString()
  @Matches(/^[A-TV-Z][0-9][0-9AB](\.[0-9A-TV-Z]{1,4})?$/i, {
    message: 'El codigo CIE-10 no tiene un formato valido',
  })
  cie10Code: string;

  @ApiProperty({ example: 'Faringitis aguda no especificada' })
  @IsString()
  diagnosis: string;

  @ApiProperty({ example: 'Reposo e hidratacion. Control si persiste fiebre.' })
  @IsString()
  notes: string;

  @ApiProperty({ required: false, example: '2026-07-15T15:00:00.000Z' })
  @IsOptional()
  @IsDateString()
  suggestedNextAppointmentAt?: string;
}

