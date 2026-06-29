import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsInt, IsOptional, IsString, Min } from 'class-validator';

export class CreateMedicationDto {
  @ApiProperty({ example: 'Acetaminofen 500mg' })
  @IsString()
  name: string;

  @ApiProperty({ example: 'medicamento' })
  @IsString()
  type: string;

  @ApiProperty({ example: 'tabletas' })
  @IsString()
  unit: string;

  @ApiProperty({ example: 100 })
  @IsInt()
  @Min(0)
  stock: number;

  @ApiProperty({ example: 20 })
  @IsInt()
  @Min(0)
  minStock: number;

  @ApiProperty({ required: false, example: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

