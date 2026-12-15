import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';
import { User } from '../users/user.entity';

@Injectable()
export class JwtStrategy {
  constructor(private jwtService: JwtService) {}

  async validateToken(authHeader: string): Promise<any> {
    const token = authHeader?.startsWith('Bearer ')
      ? authHeader.substring(7)
      : null;
    if (!token) {
      return null;
    }
    try {
      const payload = await this.jwtService.verify(token, {
        secret: process.env.JWT_SECRET,
      });
      return payload;
    } catch (error) {
      return null;
    }
  }

  async extractTokenFromHeader(authHeader: string): Promise<string | null> {
    const token = authHeader?.startsWith('Bearer ')
      ? authHeader.substring(7)
      : null;
    return token ?? null;
  }
}
