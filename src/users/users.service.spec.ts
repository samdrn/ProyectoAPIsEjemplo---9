import { ConflictException, NotFoundException } from '@nestjs/common';
import { Role } from '../common/enums/role.enum';
import { UsersService } from './users.service';

describe('UsersService', () => {
  const repository = {
    findOne: jest.fn(),
    create: jest.fn((data) => data),
    save: jest.fn((data) => ({ id: data.id ?? 'user-id', ...data })),
    find: jest.fn(),
  };

  let service: UsersService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new UsersService(repository as any);
  });

  it('crea usuarios y no expone passwordHash', async () => {
    repository.findOne.mockResolvedValue(null);

    const result = await service.create({
      fullName: 'Dra. Ana',
      email: 'ana@clinica.test',
      password: 'Medico123!',
      role: Role.Medico,
    });

    expect(result).toMatchObject({
      id: 'user-id',
      fullName: 'Dra. Ana',
      role: Role.Medico,
      isActive: true,
    });
    expect(result).not.toHaveProperty('passwordHash');
  });

  it('rechaza correos duplicados', async () => {
    repository.findOne.mockResolvedValue({ id: 'existing-id' });

    await expect(
      service.create({
        fullName: 'Dra. Ana',
        email: 'ana@clinica.test',
        password: 'Medico123!',
        role: Role.Medico,
      }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('lista usuarios sin passwordHash', async () => {
    repository.find.mockResolvedValue([
      {
        id: 'user-id',
        fullName: 'Admin',
        email: 'admin@clinica.test',
        role: Role.Admin,
        passwordHash: 'hash',
      },
    ]);

    const result = await service.findAll();

    expect(result[0]).not.toHaveProperty('passwordHash');
  });

  it('actualiza usuario existente', async () => {
    repository.findOne.mockResolvedValue({
      id: 'user-id',
      fullName: 'Admin',
      email: 'admin@clinica.test',
      role: Role.Admin,
      passwordHash: 'hash',
      isActive: true,
    });

    const result = await service.update('user-id', { fullName: 'Admin Dos' });

    expect(result.fullName).toBe('Admin Dos');
    expect(result).not.toHaveProperty('passwordHash');
  });

  it('rechaza actualizar usuario inexistente', async () => {
    repository.findOne.mockResolvedValue(null);

    await expect(
      service.update('missing-id', { fullName: 'Admin Dos' }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('no duplica usuario semilla existente', async () => {
    repository.findOne.mockResolvedValue({ id: 'admin-id' });

    const result = await service.ensureSeedUser({
      fullName: 'Admin',
      email: 'admin@clinica.test',
      password: 'Admin123!',
      role: Role.Admin,
    });

    expect(result).toEqual({ id: 'admin-id' });
    expect(repository.save).not.toHaveBeenCalled();
  });
});

