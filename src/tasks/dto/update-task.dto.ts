import { PartialType } from '@nestjs/mapped-types';
import { TaskDetailsDto } from './create-task.dto';

export class UpdateTaskDto extends PartialType(TaskDetailsDto, {
  skipNullProperties: false,
}) {}
