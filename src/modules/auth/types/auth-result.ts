export interface AuthenticatedUser {
  id: number;
  actor: 'customer' | 'staff';
  name: string;
  email: string;
  role?: string;
}

export interface AuthResult {
  accessToken: string;
  refreshToken: string;
  tokenType: 'Bearer';
  expiresIn: string;
  user: AuthenticatedUser;
}
