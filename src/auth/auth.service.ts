import { Injectable, UnauthorizedException } from '@nestjs/common';
import { Transactional } from '@/database/transaction/transactional.decorator.js';
import type { User } from '@/users/entities/user.entity.js';
import { UsersService } from '@/users/users.service.js';
import type { LoginRequestDto } from './dto/request/login-request.dto.js';
import type { RegisterRequestDto } from './dto/request/register-request.dto.js';
import { TokensResponseDto } from './dto/response/tokens-response.dto.js';
import { PasswordHasher } from './password-hasher.js';
import type { SessionContext } from './types/session-context.js';
import { SessionsService } from './sessions.service.js';
import { TokenService } from './token.service.js';

@Injectable()
export class AuthService {

  private static readonly INVALID_CREDENTIALS = 'E-mail ou senha inválidos';

  constructor(
    private readonly usersService: UsersService,
    private readonly passwordHasher: PasswordHasher,
    private readonly sessionsService: SessionsService,
    private readonly tokenService: TokenService,
  ) {}

  public async register(registerDto: RegisterRequestDto): Promise<User> {
    const passwordHash = await this.passwordHasher.hash(registerDto.password);

    return this.usersService.createUser({ email: registerDto.email, passwordHash });
  }

  @Transactional()
  public async login(loginDto: LoginRequestDto, context: SessionContext): Promise<TokensResponseDto> {
    const user = await this.usersService.findByEmail(loginDto.email);
    const passwordMatches = await this.passwordHasher.verify(user?.passwordHash ?? null, loginDto.password);

    if (!user || !passwordMatches) {
      throw new UnauthorizedException(AuthService.INVALID_CREDENTIALS);
    }

    await this.usersService.recordLogin(user);

    const issuedSession = await this.sessionsService.create(user, context);

    return new TokensResponseDto(await this.tokenService.issueAccessToken(user, issuedSession.session), issuedSession);
  }

  public async refresh(refreshToken: string): Promise<TokensResponseDto> {
    const issuedSession = await this.sessionsService.rotate(refreshToken);

    return new TokensResponseDto(await this.tokenService.issueAccessToken(issuedSession.session.user, issuedSession.session), issuedSession);
  }

  public logout(refreshToken: string): Promise<void> {
    return this.sessionsService.revoke(refreshToken);
  }
}
