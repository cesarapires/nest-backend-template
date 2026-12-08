import { Controller, Get } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '@/auth/decorators/current-user.decorator.js';
import { MeDocs } from './docs/me.docs.js';
import { UserResponseDto } from './dto/response/user-response.dto.js';
import type { User } from './entities/user.entity.js';

@ApiTags('users')
@ApiBearerAuth()
@Controller('users')
export class UsersController {

  @Get('me')
  @MeDocs()
  public me(@CurrentUser() user: User): UserResponseDto {
    return new UserResponseDto(user);
  }
}
