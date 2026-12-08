import { SetMetadata } from '@nestjs/common';
import type { RoleName } from '../types/principal.js';

export const ROLES_KEY = 'roles';

/** Restricts a route to staff members with one of the given roles. */
export const Roles = (...roles: RoleName[]) => SetMetadata(ROLES_KEY, roles);
