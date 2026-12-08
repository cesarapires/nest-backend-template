import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class ChangePasswordRequestDto {

  @ApiProperty({ example: 'senha-forte-123' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(128)
  public currentPassword: string;

  @ApiProperty({ example: 'outra-senha-forte-456' })
  @IsString()
  @MinLength(8)
  @MaxLength(128)
  public newPassword: string;
}
