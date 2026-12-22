import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Schema as MongooseSchema, Types, HydratedDocument } from 'mongoose';
import { User } from '../../users/schemas/user.schema';

export type TaskDocument = HydratedDocument<Task>;

export enum TaskStatus {
  TO_DO = 'TO_DO',
  IN_PROGRESS = 'IN_PROGRESS',
  DONE = 'DONE',
}

@Schema({ timestamps: true })
export class Task {
  @Prop({ type: String, required: true, trim: true })
  title: string;

  @Prop({ type: String, required: true, trim: true })
  description: string;

  @Prop({
    type: String,
    enum: TaskStatus,
    default: TaskStatus.TO_DO,
    required: true,
  })
  status: TaskStatus;

  @Prop({ type: String, required: true })
  priority: string;

  @Prop({ type: Number, required: true, min: 0, max: 100, default: 0 })
  progress: number;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: User.name,
    required: true,
  })
  creator: Types.ObjectId;

  @Prop({
    type: [{ type: MongooseSchema.Types.ObjectId, ref: User.name }],
    required: true,
    default: undefined,
    validate: {
      validator: (participants: Types.ObjectId[] | undefined) =>
        Array.isArray(participants) && participants.length > 0,
      message: 'A task must have at least one participant',
    },
  })
  participants: Types.ObjectId[];

  @Prop({ type: Date })
  startDate?: Date;

  @Prop({ type: Date })
  endDate?: Date;
}

export const TaskSchema = SchemaFactory.createForClass(Task);
