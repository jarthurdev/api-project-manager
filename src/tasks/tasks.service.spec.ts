import { BadRequestException, NotFoundException } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { Types } from 'mongoose';
import { User } from '../users/schemas/user.schema';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskParticipantsDto } from './dto/update-task-participants.dto';
import { UpdateTaskProgressDto } from './dto/update-task-progress.dto';
import { UpdateTaskStatusDto } from './dto/update-task-status.dto';
import { Task, TaskStatus } from './schemas/task.schema';
import { TasksService } from './tasks.service';

describe('TasksService', () => {
  let service: TasksService;
  let taskModel: {
    create: jest.Mock;
    find: jest.Mock;
    findById: jest.Mock;
    findByIdAndUpdate: jest.Mock;
    findByIdAndDelete: jest.Mock;
  };
  let userModel: { find: jest.Mock };
  let userQuery: { select: jest.Mock; lean: jest.Mock; exec: jest.Mock };

  beforeEach(async () => {
    taskModel = {
      create: jest.fn(),
      find: jest.fn(),
      findById: jest.fn(),
      findByIdAndUpdate: jest.fn(),
      findByIdAndDelete: jest.fn(),
    };
    userQuery = {
      select: jest.fn().mockReturnThis(),
      lean: jest.fn().mockReturnThis(),
      exec: jest.fn(),
    };
    userModel = {
      find: jest.fn().mockReturnValue(userQuery),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TasksService,
        { provide: getModelToken(Task.name), useValue: taskModel },
        { provide: getModelToken(User.name), useValue: userModel },
      ],
    }).compile();

    service = module.get<TasksService>(TasksService);
  });

  it('creates a task after checking the creator and participants', async () => {
    const creatorId = '507f1f77bcf86cd799439011';
    const participantId = '507f1f77bcf86cd799439012';
    userQuery.exec.mockResolvedValue([
      { _id: new Types.ObjectId(creatorId) },
      { _id: new Types.ObjectId(participantId) },
    ]);
    const dto: CreateTaskDto = {
      title: 'Plan release',
      description: 'Prepare release tasks',
      priority: 'HIGH',
      creator: creatorId,
      participants: [participantId],
    };
    const task = { _id: '507f1f77bcf86cd799439013', ...dto };
    taskModel.create.mockResolvedValue(task);

    await expect(service.create(dto)).resolves.toBe(task);
    expect(userModel.find).toHaveBeenCalledWith({
      _id: {
        $in: [new Types.ObjectId(creatorId), new Types.ObjectId(participantId)],
      },
    });
    expect(taskModel.create).toHaveBeenCalledWith({
      title: dto.title,
      description: dto.description,
      priority: dto.priority,
      creator: new Types.ObjectId(creatorId),
      participants: [new Types.ObjectId(participantId)],
    });
  });

  it('rejects references to users that do not exist', async () => {
    const creatorId = '507f1f77bcf86cd799439011';
    userQuery.exec.mockResolvedValue([]);

    await expect(
      service.create({
        title: 'Plan release',
        description: 'Prepare release tasks',
        priority: 'HIGH',
        creator: creatorId,
        participants: ['507f1f77bcf86cd799439012'],
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(taskModel.create).not.toHaveBeenCalled();
  });

  it('rejects invalid user IDs before querying MongoDB', async () => {
    await expect(
      service.create({
        title: 'Plan release',
        description: 'Prepare release tasks',
        priority: 'HIGH',
        creator: '507f1f77bcf86cd799439011',
        participants: ['invalid-id'],
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(userModel.find).not.toHaveBeenCalled();
  });

  it('lists all tasks', async () => {
    const tasks = [{ title: 'Plan release' }];
    taskModel.find.mockReturnValue({
      exec: jest.fn().mockResolvedValue(tasks),
    });

    await expect(service.findAll()).resolves.toBe(tasks);
  });

  it('rejects invalid task IDs before querying MongoDB', async () => {
    await expect(service.findOne('invalid-id')).rejects.toBeInstanceOf(
      BadRequestException,
    );
    expect(taskModel.findById).not.toHaveBeenCalled();
  });

  it('returns not found for an unknown task ID', async () => {
    taskModel.findById.mockReturnValue({
      exec: jest.fn().mockResolvedValue(null),
    });

    await expect(
      service.findOne('507f1f77bcf86cd799439011'),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('updates a task and runs schema validators', async () => {
    const id = '507f1f77bcf86cd799439011';
    const update = { title: 'Updated title' };
    const task = { _id: id, ...update };
    taskModel.findByIdAndUpdate.mockReturnValue({
      exec: jest.fn().mockResolvedValue(task),
    });

    await expect(service.update(id, update)).resolves.toBe(task);
    expect(taskModel.findByIdAndUpdate).toHaveBeenCalledWith(id, update, {
      new: true,
      runValidators: true,
    });
  });

  it('updates a task status', async () => {
    const id = '507f1f77bcf86cd799439011';
    const update: UpdateTaskStatusDto = { status: TaskStatus.DONE };
    const task = { _id: id, status: update.status };
    taskModel.findByIdAndUpdate.mockReturnValue({
      exec: jest.fn().mockResolvedValue(task),
    });

    await expect(service.updateStatus(id, update)).resolves.toBe(task);
    expect(taskModel.findByIdAndUpdate).toHaveBeenCalledWith(
      id,
      { status: TaskStatus.DONE },
      { new: true, runValidators: true },
    );
  });

  it('updates a task progress value', async () => {
    const id = '507f1f77bcf86cd799439011';
    const update: UpdateTaskProgressDto = { progress: 75 };
    const task = { _id: id, progress: update.progress };
    taskModel.findByIdAndUpdate.mockReturnValue({
      exec: jest.fn().mockResolvedValue(task),
    });

    await expect(service.updateProgress(id, update)).resolves.toBe(task);
    expect(taskModel.findByIdAndUpdate).toHaveBeenCalledWith(
      id,
      { progress: 75 },
      { new: true, runValidators: true },
    );
  });

  it('checks participants exist before updating them', async () => {
    const id = '507f1f77bcf86cd799439011';
    const participantId = '507f1f77bcf86cd799439012';
    const update: UpdateTaskParticipantsDto = {
      participants: [participantId],
    };
    userQuery.exec.mockResolvedValue([
      { _id: new Types.ObjectId(participantId) },
    ]);
    const task = { _id: id, participants: update.participants };
    taskModel.findByIdAndUpdate.mockReturnValue({
      exec: jest.fn().mockResolvedValue(task),
    });

    await expect(service.updateParticipants(id, update)).resolves.toBe(task);
    expect(taskModel.findByIdAndUpdate).toHaveBeenCalledWith(
      id,
      { participants: [new Types.ObjectId(participantId)] },
      { new: true, runValidators: true },
    );
  });

  it('returns not found when removing an unknown task', async () => {
    taskModel.findByIdAndDelete.mockReturnValue({
      exec: jest.fn().mockResolvedValue(null),
    });

    await expect(
      service.remove('507f1f77bcf86cd799439011'),
    ).rejects.toBeInstanceOf(NotFoundException);
  });
});
