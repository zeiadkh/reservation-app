import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import type { Model } from 'mongoose';

import { Idempotency } from './schema/idempotency.schema.js';

@Injectable()
export class IdempotencyService {
  constructor(
    @InjectModel(Idempotency.name)
    private readonly idempotencyModel: Model<Idempotency>,
  ) {}
  async findExistingRecord(userId: string, key: string) {
    return this.idempotencyModel.findOne({
      userId,
      key,
    });
  }
  async createRecord(userId: string, key: string, requestHash: string) {
    return this.idempotencyModel.create({
      userId,
      key,
      requestHash,
      status: 'PROCESSING',
    });
  }
  async completeRecord(
    userId: string,
    key: string,
    response: Record<string, unknown>,
  ) {
    return this.idempotencyModel.updateOne(
      {
        userId,
        key,
        status: 'PROCESSING',
      },
      {
        $set: {
          status: 'COMPLETED',
          response,
        },
      },
    );
  }
  async getRecord(userId: string, key: string) {
    return this.idempotencyModel
      .findOne({
        userId,
        key,
      })
      .lean();
  }
  
  async deleteRecord(userId: string, key: string) {
  return this.idempotencyModel.deleteOne({
    userId,
    key,
    status: 'PROCESSING',
  });
}
}
