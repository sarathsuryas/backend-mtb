export type Actor = 'customer' | 'staff';
export type RoleName = 'ADMIN' | 'MANAGER' | 'TICKET_STAFF';

export interface Principal {
  id: number;
  actor: Actor;
  role?: RoleName;
}

export interface AccessTokenPayload {
  sub: number;
  actor: Actor;
  role?: RoleName;
  jti: string;
  iat?: number;
  exp?: number;
}

export interface RequestMeta {
  userAgent?: string;
  ip?: string;
}
