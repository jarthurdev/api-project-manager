import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { CreateUserDto } from './dto/create-user.dto';
import { User } from './schemas/user.schema';
import { UsersService } from './users.service';

describe('UsersService', () => {
  let service: UsersService;
  let userModel: {
    create: jest.Mock;
    find: jest.Mock;
    findById: jest.Mock;
    findByIdAndUpdate: jest.Mock;
  };

  beforeEach(async () => {
    userModel = {
      create: jest.fn(),
      find: jest.fn(),
      findById: jest.fn(),
      findByIdAndUpdate: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: getModelToken(User.name), useValue: userModel },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  it('creates a user', async () => {
    const dto: CreateUserDto = {
      name: 'Ada Lovelace',
      email: 'ada@example.com',
    };
    const user = { _id: '507f1f77bcf86cd799439011', ...dto };
    userModel.create.mockResolvedValue(user);

    await expect(service.create(dto)).resolves.toBe(user);
    expect(userModel.create).toHaveBeenCalledWith(dto);
  });

  it('maps duplicate email errors to a conflict', async () => {
    userModel.create.mockRejectedValue({ code: 11000 });

    await expect(
      service.create({ name: 'Ada Lovelace', email: 'ada@example.com' }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('lists all users', async () => {
    const users = [{ name: 'Ada Lovelace', email: 'ada@example.com' }];
    userModel.find.mockReturnValue({
      exec: jest.fn().mockResolvedValue(users),
    });

    await expect(service.findAll()).resolves.toBe(users);
  });

  it('rejects invalid IDs before querying MongoDB', async () => {
    await expect(service.findOne('invalid-id')).rejects.toBeInstanceOf(
      BadRequestException,
    );
    expect(userModel.findById).not.toHaveBeenCalled();
  });

  it('returns not found for an unknown valid ID', async () => {
    userModel.findById.mockReturnValue({
      exec: jest.fn().mockResolvedValue(null),
    });

    await expect(
      service.findOne('507f1f77bcf86cd799439011'),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('updates a user and runs schema validators', async () => {
    const id = '507f1f77bcf86cd799439011';
    const update = { name: 'Ada Byron' };
    const user = { _id: id, ...update, email: 'ada@example.com' };
    userModel.findByIdAndUpdate.mockReturnValue({
      exec: jest.fn().mockResolvedValue(user),
    });

    await expect(service.update(id, update)).resolves.toBe(user);
    expect(userModel.findByIdAndUpdate).toHaveBeenCalledWith(id, update, {
      new: true,
      runValidators: true,
    });
  });

  it('returns not found when updating an unknown user', async () => {
    userModel.findByIdAndUpdate.mockReturnValue({
      exec: jest.fn().mockResolvedValue(null),
    });

    await expect(
      service.update('507f1f77bcf86cd799439011', { name: 'Ada Byron' }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('maps duplicate email errors during updates to a conflict', async () => {
    userModel.findByIdAndUpdate.mockReturnValue({
      exec: jest.fn().mockRejectedValue({ code: 11000 }),
    });

    await expect(
      service.update('507f1f77bcf86cd799439011', {
        email: 'existing@example.com',
      }),
    ).rejects.toBeInstanceOf(ConflictException);
  });
});
