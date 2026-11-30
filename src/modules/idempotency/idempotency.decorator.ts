import { applyDecorators, UseInterceptors } from '@nestjs/common';

import { IdempotencyInterceptor } from './idempotency.interceptor.js';

export function Idempotent() {
  return applyDecorators(
    UseInterceptors(IdempotencyInterceptor),
  );
}