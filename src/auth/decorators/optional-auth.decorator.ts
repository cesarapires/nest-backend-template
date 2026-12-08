import { SetMetadata } from '@nestjs/common';

export const IS_OPTIONAL_AUTH_KEY = 'auth:isOptional';

export function OptionalAuth(): ClassDecorator & MethodDecorator {
  return SetMetadata(IS_OPTIONAL_AUTH_KEY, true);
}
