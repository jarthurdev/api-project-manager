import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { User } from '../users/schemas/user.schema';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskParticipantsDto } from './dto/update-task-participants.dto';
import { UpdateTaskProgressDto } from './dto/update-task-progress.dto';
import { UpdateTaskStatusDto } from './dto/update-task-status.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { Task, TaskDocument } from './schemas/task.schema';

@Injectable()
export class TasksService {
  constructor(
    @InjectModel(Task.name) private readonly taskModel: Model<Task>,
    @InjectModel(User.name) private readonly userModel: Model<User>,
  ) {}

  async create(createTaskDto: CreateTaskDto): Promise<TaskDocument> {
    this.validateParticipants(createTaskDto.participants);
    const participants = createTaskDto.participants;
    await this.ensureUsersExist([createTaskDto.creator, ...participants]);

    return this.taskModel.create({
      title: createTaskDto.title,
      description: createTaskDto.description,
      priority: createTaskDto.priority,
      creator: new Types.ObjectId(createTaskDto.creator),
      participants: participants.map((id) => new Types.ObjectId(id)),
      ...(createTaskDto.startDate && {
        startDate: new Date(createTaskDto.startDate),
      }),
      ...(createTaskDto.endDate && {
        endDate: new Date(createTaskDto.endDate),
      }),
    });
  }

  findAll(): Promise<TaskDocument[]> {
    return this.taskModel.find().exec();
  }

  async findOne(id: string): Promise<TaskDocument> {
    this.validateTaskId(id);

    const task = await this.taskModel.findById(id).exec();
    if (!task) {
      throw new NotFoundException(`Task with ID "${id}" not found`);
    }
    return task;
  }

  async update(
    id: string,
    updateTaskDto: UpdateTaskDto,
  ): Promise<TaskDocument> {
    this.validateTaskId(id);

    const task = await this.taskModel
      .findByIdAndUpdate(id, updateTaskDto, {
        new: true,
        runValidators: true,
      })
      .exec();
    if (!task) {
      throw new NotFoundException(`Task with ID "${id}" not found`);
    }
    return task;
  }

  async updateStatus(
    id: string,
    updateTaskStatusDto: UpdateTaskStatusDto,
  ): Promise<TaskDocument> {
    this.validateTaskId(id);

    const task = await this.taskModel
      .findByIdAndUpdate(
        id,
        { status: updateTaskStatusDto.status },
        {
          new: true,
          runValidators: true,
        },
      )
      .exec();
    if (!task) {
      throw new NotFoundException(`Task with ID "${id}" not found`);
    }
    return task;
  }

  async updateProgress(
    id: string,
    updateTaskProgressDto: UpdateTaskProgressDto,
  ): Promise<TaskDocument> {
    this.validateTaskId(id);

    const task = await this.taskModel
      .findByIdAndUpdate(
        id,
        { progress: updateTaskProgressDto.progress },
        {
          new: true,
          runValidators: true,
        },
      )
      .exec();
    if (!task) {
      throw new NotFoundException(`Task with ID "${id}" not found`);
    }
    return task;
  }

  async updateParticipants(
    id: string,
    updateTaskParticipantsDto: UpdateTaskParticipantsDto,
  ): Promise<TaskDocument> {
    this.validateTaskId(id);
    this.validateParticipants(updateTaskParticipantsDto.participants);
    await this.ensureUsersExist(updateTaskParticipantsDto.participants);

    const task = await this.taskModel
      .findByIdAndUpdate(
        id,
        {
          participants: updateTaskParticipantsDto.participants.map(
            (participantId) => new Types.ObjectId(participantId),
          ),
        },
        {
          new: true,
          runValidators: true,
        },
      )
      .exec();
    if (!task) {
      throw new NotFoundException(`Task with ID "${id}" not found`);
    }
    return task;
  }

  async remove(id: string): Promise<TaskDocument> {
    this.validateTaskId(id);

    const task = await this.taskModel.findByIdAndDelete(id).exec();
    if (!task) {
      throw new NotFoundException(`Task with ID "${id}" not found`);
    }
    return task;
  }

  private async ensureUsersExist(userIds: string[]): Promise<void> {
    const invalidIds = userIds.filter((id) => !isObjectId(id));
    if (invalidIds.length > 0) {
      throw new BadRequestException(
        `Invalid user ID(s): ${[...new Set(invalidIds)].join(', ')}`,
      );
    }

    const uniqueIds = [...new Set(userIds.map((id) => id.toLowerCase()))];
    const objectIds = uniqueIds.map((id) => new Types.ObjectId(id));
    const users = await this.userModel
      .find({ _id: { $in: objectIds } })
      .select('_id')
      .lean()
      .exec();
    const existingIds = new Set(users.map((user) => user._id.toString()));
    const missingIds = uniqueIds.filter((id) => !existingIds.has(id));

    if (missingIds.length > 0) {
      throw new BadRequestException(
        `User ID(s) do not exist: ${missingIds.join(', ')}`,
      );
    }
  }

  private validateParticipants(participants: string[]): void {
    if (!Array.isArray(participants) || participants.length === 0) {
      throw new BadRequestException(
        'A task must have at least one participant',
      );
    }
  }

  private validateTaskId(id: string): void {
    if (!isObjectId(id)) {
      throw new BadRequestException('Invalid task ID');
    }
  }
}

function isObjectId(value: string): boolean {
  return /^[\da-f]{24}$/i.test(value);
}
