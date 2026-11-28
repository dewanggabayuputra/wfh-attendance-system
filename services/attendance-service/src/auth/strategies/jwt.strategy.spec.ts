import { ConfigService } from '@nestjs/config';
import { describe, expect, it } from 'vitest';
import { JwtStrategy } from './jwt.strategy';

describe('JwtStrategy', () => {
  it('maps the JWT subject to the user id used by attendance handlers', () => {
    const strategy = new JwtStrategy(
      new ConfigService({ JWT_SECRET: 'test-secret' }),
    );

    expect(
      strategy.validate({
        sub: 'employee-id',
        email: 'employee@example.com',
        role: 'EMPLOYEE',
      }),
    ).toEqual({
      id: 'employee-id',
      email: 'employee@example.com',
      role: 'EMPLOYEE',
    });
  });
});
