import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsInt,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';

export class CreatePrescriptionItemDto {
  @ApiProperty()
  @IsString()
  medicationId: string;

  @ApiProperty({ example: 10 })
  @IsInt()
  @Min(1)
  quantity: number;

  @ApiProperty({ example: '1 tableta' })
  @IsString()
  dose: string;

  @ApiProperty({ example: 'Cada 8 horas' })
  @IsString()
  frequency: string;

  @ApiProperty({ example: '5 dias' })
  @IsString()
  duration: string;
}

export class CreatePrescriptionDto {
  @ApiProperty()
  @IsString()
  consultationId: string;

  @ApiProperty({ type: [CreatePrescriptionItemDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CreatePrescriptionItemDto)
  items: CreatePrescriptionItemDto[];
}

