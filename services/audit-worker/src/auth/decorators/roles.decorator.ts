import { SetMetadata } from '@nestjs/common';

export const ROLES_KEY = 'roles';

export type UserRole = 'EMPLOYEE' | 'HR_ADMIN';

export const Roles = (...roles: UserRole[]) =>
  SetMetadata(ROLES_KEY, roles);