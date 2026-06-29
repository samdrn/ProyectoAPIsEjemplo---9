import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Role } from '../common/enums/role.enum';
import { UsersService } from '../users/users.service';

@Injectable()
export class SeedService implements OnApplicationBootstrap {
  private readonly logger = new Logger(SeedService.name);

  constructor(
    private readonly configService: ConfigService,
    private readonly usersService: UsersService,
  ) {}

  async onApplicationBootstrap() {
    const enabled = this.configService.get<string>('SEED_ON_BOOTSTRAP') === 'true';

    if (!enabled) {
      return;
    }

    await this.usersService.ensureSeedUser({
      fullName: 'Administrador General',
      email: 'admin@clinica.test',
      password: 'Admin123!',
      role: Role.Admin,
    });

    await this.usersService.ensureSeedUser({
      fullName: 'Dr. Mario Medico',
      email: 'medico@clinica.test',
      password: 'Medico123!',
      role: Role.Medico,
    });

    await this.usersService.ensureSeedUser({
      fullName: 'Enf. Laura Enfermera',
      email: 'enfermera@clinica.test',
      password: 'Enfermera123!',
      role: Role.Enfermera,
    });

    await this.usersService.ensureSeedUser({
      fullName: 'Sofia Recepcion',
      email: 'recepcion@clinica.test',
      password: 'Recepcion123!',
      role: Role.Recepcion,
    });

    this.logger.log('Usuarios semilla verificados');
  }
}

