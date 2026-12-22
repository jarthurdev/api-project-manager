import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CreateTaskDto } from './create-task.dto';
import { UpdateTaskParticipantsDto } from './update-task-participants.dto';
import { UpdateTaskProgressDto } from './update-task-progress.dto';
import { UpdateTaskStatusDto } from './update-task-status.dto';
import { TaskStatus } from '../schemas/task.schema';

describe('Kanban task DTOs', () => {
  it.each(Object.values(TaskStatus))('accepts status %s', async (status) => {
    const dto = plainToInstance(UpdateTaskStatusDto, { status });
    await expect(validate(dto)).resolves.toHaveLength(0);
  });

  it('rejects statuses outside the supported values', async () => {
    const dto = plainToInstance(UpdateTaskStatusDto, { status: 'BLOCKED' });
    await expect(validate(dto)).resolves.not.toHaveLength(0);
  });

  it.each([0, 100])('accepts progress %s', async (progress) => {
    const dto = plainToInstance(UpdateTaskProgressDto, { progress });
    await expect(validate(dto)).resolves.toHaveLength(0);
  });

  it.each([-1, 100.1, '50'])(
    'rejects progress %s outside the numeric range',
    async (progress) => {
      const dto = plainToInstance(UpdateTaskProgressDto, { progress });
      await expect(validate(dto)).resolves.not.toHaveLength(0);
    },
  );

  it('requires at least one participant when creating a task', async () => {
    const dto = plainToInstance(CreateTaskDto, {
      title: 'Task',
      description: 'Description',
      priority: 'HIGH',
      creator: '507f1f77bcf86cd799439011',
      participants: [],
    });

    await expect(validate(dto)).resolves.not.toHaveLength(0);
  });

  it('requires at least one valid participant in participant updates', async () => {
    const emptyDto = plainToInstance(UpdateTaskParticipantsDto, {
      participants: [],
    });
    const invalidDto = plainToInstance(UpdateTaskParticipantsDto, {
      participants: ['invalid-id'],
    });

    await expect(validate(emptyDto)).resolves.not.toHaveLength(0);
    await expect(validate(invalidDto)).resolves.not.toHaveLength(0);
  });
});
