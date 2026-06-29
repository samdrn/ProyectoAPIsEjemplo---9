import { ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Role } from '../enums/role.enum';
import { RolesGuard } from './roles.guard';

describe('RolesGuard', () => {
  const reflector = {
    getAllAndOverride: jest.fn(),
  };

  const context = (user?: any) =>
    ({
      getHandler: jest.fn(),
      getClass: jest.fn(),
      switchToHttp: () => ({
        getRequest: () => ({ user }),
      }),
    }) as any;

  let guard: RolesGuard;

  beforeEach(() => {
    jest.clearAllMocks();
    guard = new RolesGuard(reflector as unknown as Reflector);
  });

  it('permite rutas sin roles requeridos', () => {
    reflector.getAllAndOverride.mockReturnValue([]);

    expect(guard.canActivate(context())).toBe(true);
  });

  it('permite usuario con rol requerido', () => {
    reflector.getAllAndOverride.mockReturnValue([Role.Admin]);

    expect(guard.canActivate(context({ role: Role.Admin }))).toBe(true);
  });

  it('rechaza usuario sin rol requerido', () => {
    reflector.getAllAndOverride.mockReturnValue([Role.Admin]);

    expect(() => guard.canActivate(context({ role: Role.Medico }))).toThrow(
      ForbiddenException,
    );
  });
});

