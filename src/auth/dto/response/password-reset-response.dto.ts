import { ApiProperty } from '@nestjs/swagger';
import type { PasswordReset } from '@/auth/entities/password-reset.entity.js';

export class PasswordResetResponseDto {

  @ApiProperty({ example: 'user@app.local' })
  public readonly email: string;

  constructor({ user }: PasswordReset) {
    this.email = user.email;
  }
}
