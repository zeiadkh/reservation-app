import { Global, Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import {
  Idempotency,
  IdempotencyRecordSchema,
} from './schema/idempotency.schema.js';

import { IdempotencyService } from './idempotency.service.js';

@Global()
@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: Idempotency.name,
        schema: IdempotencyRecordSchema,
      },
    ]),
  ],
  providers: [IdempotencyService],
  exports: [IdempotencyService],
})
export class IdempotencyModule {}