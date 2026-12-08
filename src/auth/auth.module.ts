import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { DatabaseModule } from '@/database/database.module.js';
import { EmailModule } from '@/email/email.module.js';
import { UsersModule } from '@/users/users.module.js';
import { AuthConfig } from './auth.config.js';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { JwtAuthGuard } from './guards/jwt-auth.guard.js';
import { RolesGuard } from './guards/roles.guard.js';
import { JwtStrategy } from './jwt.strategy.js';
import { PasswordController } from './password.controller.js';
import { PasswordHasher } from './password-hasher.js';
import { PasswordResetsService } from './password-resets.service.js';
import { PasswordReset } from './entities/password-reset.entity.js';
import { Session } from './entities/session.entity.js';
import { SessionsService } from './sessions.service.js';
import { TokenService } from './token.service.js';

@Module({
  imports: [
    UsersModule,
    EmailModule,
    PassportModule,
    DatabaseModule.forFeature([Session, PasswordReset]),
    JwtModule.register({ secret: AuthConfig.JWT_SECRET, signOptions: { algorithm: 'HS256', expiresIn: AuthConfig.ACCESS_TOKEN_TTL_SECONDS } }),
  ],
  controllers: [AuthController, PasswordController],
  providers: [
    AuthService,
    PasswordHasher,
    PasswordResetsService,
    SessionsService,
    TokenService,
    JwtStrategy,
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
  ],
})
export class AuthModule {}
