import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import type { Principal } from '../types/principal.js';

export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext): Principal | undefined =>
    context.switchToHttp().getRequest().user,
);
