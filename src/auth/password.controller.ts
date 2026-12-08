import { Body, Controller, Headers, Ip, Put } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import type { User } from '@/users/entities/user.entity.js';
import { AuthService } from './auth.service.js';
import { CurrentUser } from './decorators/current-user.decorator.js';
import { ChangePasswordDocs } from './docs/change-password.docs.js';
import { ChangePasswordRequestDto } from './dto/request/change-password-request.dto.js';
import { TokensResponseDto } from './dto/response/tokens-response.dto.js';

@ApiTags('auth')
@Controller('auth/password')
export class PasswordController {

  constructor(private readonly authService: AuthService) {}

  @Put()
  @ChangePasswordDocs()
  public change(@CurrentUser() user: User, @Body() request: ChangePasswordRequestDto, @Ip() ip: string, @Headers('user-agent') userAgent?: string): Promise<TokensResponseDto> {
    return this.authService.changePassword(user, request, { ip, userAgent });
  }
}
