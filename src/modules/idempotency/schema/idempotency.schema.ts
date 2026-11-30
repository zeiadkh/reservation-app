import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types } from 'mongoose';

@Schema({ timestamps: true })
export class Idempotency {
  @Prop({ required: true })
  key: string;

  @Prop({ type: Types.ObjectId, required: true })
  userId: Types.ObjectId;

  @Prop({ required: true })
  requestHash: string;

  @Prop({
    required: true,
    enum: ['PROCESSING', 'COMPLETED'],
    default: 'PROCESSING',
  })
  status: string;

  @Prop({ type: Object })
  response?: Record<string, unknown>;
}

export const IdempotencyRecordSchema =
  SchemaFactory.createForClass(Idempotency);

IdempotencyRecordSchema.index(
  { userId: 1, key: 1 },
  { unique: true },
);