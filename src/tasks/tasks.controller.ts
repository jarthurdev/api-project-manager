import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskParticipantsDto } from './dto/update-task-participants.dto';
import { UpdateTaskProgressDto } from './dto/update-task-progress.dto';
import { UpdateTaskStatusDto } from './dto/update-task-status.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { TaskDocument } from './schemas/task.schema';
import { TasksService } from './tasks.service';

@Controller('api/v1/tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Post()
  create(@Body() createTaskDto: CreateTaskDto): Promise<TaskDocument> {
    return this.tasksService.create(createTaskDto);
  }

  @Get()
  findAll(): Promise<TaskDocument[]> {
    return this.tasksService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string): Promise<TaskDocument> {
    return this.tasksService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateTaskDto: UpdateTaskDto,
  ): Promise<TaskDocument> {
    return this.tasksService.update(id, updateTaskDto);
  }

  @Patch(':id/status')
  updateStatus(
    @Param('id') id: string,
    @Body() updateTaskStatusDto: UpdateTaskStatusDto,
  ): Promise<TaskDocument> {
    return this.tasksService.updateStatus(id, updateTaskStatusDto);
  }

  @Patch(':id/progress')
  updateProgress(
    @Param('id') id: string,
    @Body() updateTaskProgressDto: UpdateTaskProgressDto,
  ): Promise<TaskDocument> {
    return this.tasksService.updateProgress(id, updateTaskProgressDto);
  }

  @Patch(':id/participants')
  updateParticipants(
    @Param('id') id: string,
    @Body() updateTaskParticipantsDto: UpdateTaskParticipantsDto,
  ): Promise<TaskDocument> {
    return this.tasksService.updateParticipants(id, updateTaskParticipantsDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string): Promise<TaskDocument> {
    return this.tasksService.remove(id);
  }
}
