import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { Repository } from 'typeorm';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { User } from './entities/user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {}

  async create(createUserDto: CreateUserDto) {
    const existingUser = await this.usersRepository.findOne({
      where: { email: createUserDto.email },
    });

    if (existingUser) {
      throw new ConflictException('Ya existe un usuario con ese correo');
    }

    const user = this.usersRepository.create({
      fullName: createUserDto.fullName,
      email: createUserDto.email,
      role: createUserDto.role,
      isActive: createUserDto.isActive ?? true,
      passwordHash: await bcrypt.hash(createUserDto.password, 10),
    });

    const saved = await this.usersRepository.save(user);
    return this.toPublicUser(saved);
  }

  async findAll() {
    const users = await this.usersRepository.find({
      order: { fullName: 'ASC' },
    });
    return users.map((user) => this.toPublicUser(user));
  }

  async findOne(id: string) {
    return this.usersRepository.findOne({ where: { id } });
  }

  async findByEmailWithPassword(email: string) {
    return this.usersRepository.findOne({ where: { email } });
  }

  async update(id: string, updateUserDto: UpdateUserDto) {
    const user = await this.usersRepository.findOne({ where: { id } });

    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }

    Object.assign(user, updateUserDto);
    const saved = await this.usersRepository.save(user);
    return this.toPublicUser(saved);
  }

  async ensureSeedUser(createUserDto: CreateUserDto) {
    const existingUser = await this.usersRepository.findOne({
      where: { email: createUserDto.email },
    });

    if (existingUser) {
      return existingUser;
    }

    const user = this.usersRepository.create({
      fullName: createUserDto.fullName,
      email: createUserDto.email,
      role: createUserDto.role,
      passwordHash: await bcrypt.hash(createUserDto.password, 10),
      isActive: true,
    });

    return this.usersRepository.save(user);
  }

  private toPublicUser(user: User) {
    const { passwordHash: _passwordHash, ...publicUser } = user;
    return publicUser;
  }
}

