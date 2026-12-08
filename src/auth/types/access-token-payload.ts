import type { UserRole } from '@/users/enums/user-role.enum.js';

export interface AccessTokenPayload {
  sub: string;
  role: UserRole;
  sid: string;
}
