import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';

import { User, UserSchema } from '../users/schemas/user.shema.js';
import {
  UserSession,
  UserSessionSchema,
} from '../sessions/schemas/user.session.schema.js';

import { AuthController } from './auth-controller.js';
import { AuthService } from './auth-service.js';
import { JwtAuthGuard } from './guards/jwt-auth.guard.js';
import { RolesGuard } from './guards/roles.guard.js';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { PassportModule } from '@nestjs/passport';
import { JwtStrategy } from './strategy/jwt-strategy.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: UserSession.name, schema: UserSessionSchema },
    ]),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: () => ({
        privateKey: readFileSync(
          resolve(process.cwd(), 'keys/private.pem'),
          'utf8',
        ),
        publicKey: readFileSync(
          resolve(process.cwd(), 'keys/public.pem'),
          'utf8',
        ),
        signOptions: {
          algorithm: 'RS256',
          expiresIn: '15m',
        },
        verifyOptions: {
          algorithms: ['RS256'],
        },
      }),
    }),
    PassportModule.register({defaultStrategy: 'jwt'})
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtAuthGuard, RolesGuard, JwtStrategy],
  exports: [JwtModule, JwtAuthGuard, RolesGuard],
})
export class AuthModule {}
