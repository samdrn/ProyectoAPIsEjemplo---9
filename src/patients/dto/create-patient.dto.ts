import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsEmail, IsOptional, IsString } from 'class-validator';

export class CreatePatientDto {
  @ApiProperty({ example: '0614-010101-101-1' })
  @IsString()
  documentNumber: string;

  @ApiProperty({ example: 'Carlos' })
  @IsString()
  firstName: string;

  @ApiProperty({ example: 'Hernandez' })
  @IsString()
  lastName: string;

  @ApiProperty({ example: '1995-04-16' })
  @IsDateString()
  birthDate: string;

  @ApiProperty({ example: 'masculino' })
  @IsString()
  gender: string;

  @ApiProperty({ example: '7777-1234' })
  @IsString()
  phone: string;

  @ApiProperty({ required: false, example: 'carlos@mail.test' })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiProperty({ example: 'San Salvador' })
  @IsString()
  address: string;

  @ApiProperty({ required: false, example: 'Hipertension arterial' })
  @IsOptional()
  @IsString()
  chronicDiseases?: string;

  @ApiProperty({ required: false, example: 'Penicilina' })
  @IsOptional()
  @IsString()
  allergies?: string;
}

