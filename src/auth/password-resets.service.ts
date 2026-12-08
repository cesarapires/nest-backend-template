import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import { Transactional } from '@/database/transaction/transactional.decorator.js';
import { EmailService } from '@/email/email.service.js';
import type { User } from '@/users/entities/user.entity.js';
import { UsersService } from '@/users/users.service.js';
import { AuthConfig } from './auth.config.js';
import { TokensResponseDto } from './dto/response/tokens-response.dto.js';
import { PasswordReset } from './entities/password-reset.entity.js';
import { PasswordHasher } from './password-hasher.js';
import { PasswordResetToken } from './password-reset-token.js';
import { SessionsService } from './sessions.service.js';
import { TokenService } from './token.service.js';
import type { SessionContext } from './types/session-context.js';

@Injectable()
export class PasswordResetsService {

  public static readonly INVALID_LINK = 'Este link não vale mais. Peça um novo em "Esqueci minha senha".';

  private static readonly MINUTE = 60_000;

  private static readonly MINUTES_PER_HOUR = 60;

  constructor(
    @InjectRepository(PasswordReset) private readonly passwordResetsRepository: Repository<PasswordReset>,
    private readonly usersService: UsersService,
    private readonly passwordHasher: PasswordHasher,
    private readonly sessionsService: SessionsService,
    private readonly tokenService: TokenService,
    private readonly emailService: EmailService,
  ) {}

  @Transactional()
  public async request(email: string): Promise<void> {
    const user = await this.usersService.findByEmail(email);

    if (!user) {
      return;
    }

    const token = await this.issue(user, AuthConfig.PASSWORD_RESET_TTL_MINUTES);

    await this.emailService.send(user.email, 'password-reset', {
      email: user.email,
      link: `${AuthConfig.PASSWORD_RESET_URL}?token=${encodeURIComponent(token)}`,
      validFor: PasswordResetsService.describeValidity(AuthConfig.PASSWORD_RESET_TTL_MINUTES),
    });
  }

  public async find(token: string): Promise<PasswordReset> {
    const passwordReset = await this.passwordResetsRepository.findOne({ where: { tokenHash: PasswordResetToken.hash(token) }, relations: { user: true } });

    if (!passwordReset?.user || !passwordReset.isValid(new Date())) {
      throw new BadRequestException(PasswordResetsService.INVALID_LINK);
    }

    return passwordReset;
  }

  @Transactional()
  public async confirm(token: string, password: string, context: SessionContext): Promise<TokensResponseDto> {
    const passwordReset = await this.find(token);
    const { user } = passwordReset;
    const used = await this.passwordResetsRepository.update({ id: passwordReset.id, usedAt: IsNull() }, { usedAt: new Date() });

    if (used.affected !== 1) {
      throw new BadRequestException(PasswordResetsService.INVALID_LINK);
    }

    await this.usersService.updatePassword(user, await this.passwordHasher.hash(password));
    await this.sessionsService.revokeAllOf(user);
    await this.usersService.recordLogin(user);

    const issuedSession = await this.sessionsService.create(user, context);

    return new TokensResponseDto(await this.tokenService.issueAccessToken(user, issuedSession.session), issuedSession);
  }

  private async issue(user: User, minutes: number): Promise<string> {
    const token = PasswordResetToken.generate();

    await this.passwordResetsRepository.update({ user: { id: user.id }, usedAt: IsNull() }, { usedAt: new Date() });
    await this.passwordResetsRepository.save(
      this.passwordResetsRepository.create({
        user,
        tokenHash: PasswordResetToken.hash(token),
        expiresAt: new Date(Date.now() + minutes * PasswordResetsService.MINUTE),
        usedAt: null,
      }),
    );

    return token;
  }

  private static describeValidity(minutes: number): string {
    if (minutes % PasswordResetsService.MINUTES_PER_HOUR !== 0) {
      return `${minutes} minutos`;
    }

    const hours = minutes / PasswordResetsService.MINUTES_PER_HOUR;

    return hours === 1 ? '1 hora' : `${hours} horas`;
  }
}
