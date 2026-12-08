import type { RefreshToken } from '@/auth/refresh-token.js';
import type { Session } from '@/auth/entities/session.entity.js';

export interface IssuedSession {
  session: Session;
  refreshToken: RefreshToken;
}
