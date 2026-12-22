import { model, Types } from 'mongoose';
import { Task, TaskSchema } from './task.schema';

const TaskValidationModel = model<Task>('TaskValidation', TaskSchema);

describe('TaskSchema', () => {
  const validTask = {
    title: 'Task',
    description: 'Description',
    priority: 'HIGH',
    creator: new Types.ObjectId(),
    participants: [new Types.ObjectId()],
  };

  it('rejects tasks without participants', () => {
    const task = new TaskValidationModel({ ...validTask, participants: [] });

    expect(task.validateSync()?.errors.participants).toBeDefined();
  });

  it('requires a creator', () => {
    const task = new TaskValidationModel({
      ...validTask,
      creator: undefined,
    });

    expect(task.validateSync()?.errors.creator).toBeDefined();
  });

  it('enforces status and progress constraints at the schema level', () => {
    const task = new TaskValidationModel({
      ...validTask,
      status: 'BLOCKED',
      progress: 101,
    });
    const errors = task.validateSync()?.errors;

    expect(errors?.status).toBeDefined();
    expect(errors?.progress).toBeDefined();
  });
});
