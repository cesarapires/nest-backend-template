import type { ConnectionTestData } from './connection-test/connection-test-data.js';
import type { PasswordResetData } from './password-reset/password-reset-data.js';

export interface EmailTemplates {
  'connection-test': ConnectionTestData;
  'password-reset': PasswordResetData;
}
