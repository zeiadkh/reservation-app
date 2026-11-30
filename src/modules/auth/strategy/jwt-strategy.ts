import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { InjectModel } from '@nestjs/mongoose';
import type { Model } from 'mongoose';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { User } from '../../users/schemas/user.shema.js';

interface AccessTokenPayload {
  sub: string;
  role: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(
    @InjectModel(User.name)
    private readonly userModel: Model<User>,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: readFileSync(
        resolve(process.cwd(), 'keys/public.pem'),
        'utf8',
      ),
      algorithms: ['RS256'],
    });
  }

  async validate(payload: AccessTokenPayload) {
    const user = await this.userModel
      .findById(payload.sub)
      .select('_id role isActive')
      .lean();

    if (!user || !user.isActive) {
      throw new UnauthorizedException('Account is inactive or no longer exists');
    }

    return {
      sub: user._id.toString(),
      role: user.role,
    };
  }
}