import { createHash, randomBytes } from 'node:crypto';

export class PasswordResetToken {

  private static readonly SECRET_BYTES = 32;

  public static generate(): string {
    return randomBytes(PasswordResetToken.SECRET_BYTES).toString('base64url');
  }

  public static hash(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }
}
