import { UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { Role } from '../common/enums/role.enum';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  const usersService = {
    findByEmailWithPassword: jest.fn(),
  };
  const jwtService = {
    signAsync: jest.fn(),
  };

  let service: AuthService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new AuthService(usersService as any, jwtService as any);
  });

  it('retorna token y usuario cuando las credenciales son validas', async () => {
    const passwordHash = await bcrypt.hash('Admin123!', 10);
    usersService.findByEmailWithPassword.mockResolvedValue({
      id: 'admin-id',
      fullName: 'Admin',
      email: 'admin@clinica.test',
      passwordHash,
      role: Role.Admin,
      isActive: true,
    });
    jwtService.signAsync.mockResolvedValue('jwt-token');

    const result = await service.login({
      email: 'admin@clinica.test',
      password: 'Admin123!',
    });

    expect(result.accessToken).toBe('jwt-token');
    expect(result.user).toMatchObject({
      id: 'admin-id',
      role: Role.Admin,
    });
  });

  it('rechaza usuario inexistente o inactivo', async () => {
    usersService.findByEmailWithPassword.mockResolvedValue(null);

    await expect(
      service.login({ email: 'nadie@test.com', password: 'Admin123!' }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('rechaza password incorrecto', async () => {
    const passwordHash = await bcrypt.hash('Admin123!', 10);
    usersService.findByEmailWithPassword.mockResolvedValue({
      id: 'admin-id',
      email: 'admin@clinica.test',
      passwordHash,
      role: Role.Admin,
      isActive: true,
    });

    await expect(
      service.login({ email: 'admin@clinica.test', password: 'otro-pass' }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });
});

