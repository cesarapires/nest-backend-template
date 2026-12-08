import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, MaxLength } from 'class-validator';
import { NormalizeEmail } from '@/validation/normalize-email.decorator.js';

export class RequestPasswordResetRequestDto {

  @ApiProperty({ example: 'user@app.local' })
  @NormalizeEmail()
  @IsEmail()
  @MaxLength(254)
  public email: string;
}
