import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsEmail, IsEnum, IsOptional, IsString, MinLength } from 'class-validator';
import { Role } from '../../common/enums/role.enum';

export class CreateUserDto {
  @ApiProperty({ example: 'Dra. Ana Lopez' })
  @IsString()
  fullName: string;

  @ApiProperty({ example: 'ana@clinica.test' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'Medico123!' })
  @IsString()
  @MinLength(6)
  password: string;

  @ApiProperty({ enum: Role, example: Role.Medico })
  @IsEnum(Role)
  role: Role;

  @ApiProperty({ required: false, example: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

