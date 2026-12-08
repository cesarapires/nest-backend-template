import { Body, Controller, Get, Headers, HttpCode, HttpStatus, Ip, Param, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { UserResponseDto } from '@/users/dto/response/user-response.dto.js';
import { AuthService } from './auth.service.js';
import { Public } from './decorators/public.decorator.js';
import { ConfirmPasswordResetDocs } from './docs/confirm-password-reset.docs.js';
import { GetPasswordResetDocs } from './docs/get-password-reset.docs.js';
import { LoginDocs } from './docs/login.docs.js';
import { LogoutDocs } from './docs/logout.docs.js';
import { RefreshDocs } from './docs/refresh.docs.js';
import { RegisterDocs } from './docs/register.docs.js';
import { RequestPasswordResetDocs } from './docs/request-password-reset.docs.js';
import { ConfirmPasswordResetRequestDto } from './dto/request/confirm-password-reset-request.dto.js';
import { LoginRequestDto } from './dto/request/login-request.dto.js';
import { RefreshTokenRequestDto } from './dto/request/refresh-token-request.dto.js';
import { RegisterRequestDto } from './dto/request/register-request.dto.js';
import { RequestPasswordResetRequestDto } from './dto/request/request-password-reset-request.dto.js';
import { PasswordResetResponseDto } from './dto/response/password-reset-response.dto.js';
import { TokensResponseDto } from './dto/response/tokens-response.dto.js';
import { PasswordResetsService } from './password-resets.service.js';

@Public()
@ApiTags('auth')
@Controller('auth')
export class AuthController {

  constructor(
    private readonly authService: AuthService,
    private readonly passwordResetsService: PasswordResetsService,
  ) {}

  @Post('register')
  @RegisterDocs()
  public async register(@Body() registerDto: RegisterRequestDto): Promise<UserResponseDto> {
    return new UserResponseDto(await this.authService.register(registerDto));
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @LoginDocs()
  public login(@Body() loginDto: LoginRequestDto, @Ip() ip: string, @Headers('user-agent') userAgent?: string): Promise<TokensResponseDto> {
    return this.authService.login(loginDto, { ip, userAgent });
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @RefreshDocs()
  public refresh(@Body() refreshTokenDto: RefreshTokenRequestDto): Promise<TokensResponseDto> {
    return this.authService.refresh(refreshTokenDto.refreshToken);
  }

  @Post('password-resets')
  @HttpCode(HttpStatus.NO_CONTENT)
  @RequestPasswordResetDocs()
  public requestPasswordReset(@Body() request: RequestPasswordResetRequestDto): Promise<void> {
    return this.passwordResetsService.request(request.email);
  }

  @Get('password-resets/:token')
  @GetPasswordResetDocs()
  public async getPasswordReset(@Param('token') token: string): Promise<PasswordResetResponseDto> {
    return new PasswordResetResponseDto(await this.passwordResetsService.find(token));
  }

  @Post('password-resets/:token/confirm')
  @HttpCode(HttpStatus.OK)
  @ConfirmPasswordResetDocs()
  public confirmPasswordReset(
    @Param('token') token: string,
    @Body() request: ConfirmPasswordResetRequestDto,
    @Ip() ip: string,
    @Headers('user-agent') userAgent?: string,
  ): Promise<TokensResponseDto> {
    return this.passwordResetsService.confirm(token, request.password, { ip, userAgent });
  }

  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  @LogoutDocs()
  public logout(@Body() refreshTokenDto: RefreshTokenRequestDto): Promise<void> {
    return this.authService.logout(refreshTokenDto.refreshToken);
  }
}
