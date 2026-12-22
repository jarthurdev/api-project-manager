import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { UpdateTaskDto } from './update-task.dto';

describe('UpdateTaskDto', () => {
  it('does not allow status, progress, creator, or participants updates', async () => {
    const dto = plainToInstance(UpdateTaskDto, {
      title: 'Updated title',
      status: 'DONE',
      progress: 100,
      creator: '507f1f77bcf86cd799439011',
      participants: ['507f1f77bcf86cd799439012'],
    });

    const errors = await validate(dto, {
      whitelist: true,
      forbidNonWhitelisted: true,
    });

    expect(errors.map(({ property }) => property).sort()).toEqual(
      ['creator', 'participants', 'progress', 'status'].sort(),
    );
  });
});
