import { ApiProperty } from '@nestjs/swagger';
import { IsString, MaxLength, MinLength } from 'class-validator';

export class ConfirmPasswordResetRequestDto {

  @ApiProperty({ example: 'outra-senha-forte-456' })
  @IsString()
  @MinLength(8)
  @MaxLength(128)
  public password: string;
}
