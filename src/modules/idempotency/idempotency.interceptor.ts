import {
  CallHandler,
  ConflictException,
  ExecutionContext,
  Injectable,
  NestInterceptor,
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';

import { createHash } from 'node:crypto';

import { Observable, from, of, throwError, map } from 'rxjs';

import { catchError, concatMap, switchMap } from 'rxjs/operators';

import { IdempotencyService } from './idempotency.service.js';

@Injectable()
export class IdempotencyInterceptor implements NestInterceptor {
  constructor(private readonly idempotencyService: IdempotencyService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest();

    const key = request.headers['idempotency-key'];
    const userId = request.user?.sub;

    // Validate Idempotency-Key
    if (!key || typeof key !== 'string') {
      throw new BadRequestException('Idempotency-Key header is required');
    }

    // Validate authenticated user
    if (!userId || typeof userId !== 'string') {
      throw new InternalServerErrorException(
        'Authenticated user ID is missing',
      );
    }

    // Generate request fingerprint
    const requestHash = createHash('sha256')
      .update(
        JSON.stringify({
          method: request.method,
          url: request.originalUrl,
          body: request.body,
        }),
      )
      .digest('hex');

    return from(
      this.idempotencyService.createRecord(userId, key, requestHash),
    ).pipe(
      catchError((error) => {
        if (error.code !== 11000) {
          return throwError(() => error);
        }

        return from(this.idempotencyService.getRecord(userId, key)).pipe(
          switchMap((record) => {
            if (!record) {
              return throwError(
                () =>
                  new InternalServerErrorException(
                    'Idempotency record not found',
                  ),
              );
            }

            if (record.requestHash !== requestHash) {
              return throwError(
                () =>
                  new ConflictException(
                    'Idempotency key reused with different request data',
                  ),
              );
            }

            if (record.status === 'COMPLETED') {
              return of({
                cached: true,
                response: record.response,
              });
            }

            return throwError(
              () => new ConflictException('Request is already being processed'),
            );
          }),
        );
      }),

      switchMap((result) => {
        if ('cached' in result && result.cached) {
          return of(result.response);
        }

        return next.handle().pipe(
          catchError((businessError) =>
            from(this.idempotencyService.deleteRecord(userId, key)).pipe(
              catchError(() => of(null)),
              switchMap(() => throwError(() => businessError)),
            ),
          ),

          concatMap((response) =>
            from(
              this.idempotencyService.completeRecord(userId, key, response),
            ).pipe(
              map((result) => {
                if (result.matchedCount !== 1) {
                  throw new InternalServerErrorException(
                    'Failed to save idempotency response',
                  );
                }

                return response;
              }),
              catchError(() =>
                throwError(
                  () =>
                    new InternalServerErrorException(
                      'Failed to save idempotency response',
                    ),
                ),
              ),
            ),
          ),
        );
      }),
    );
  }
}
