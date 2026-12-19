import { Test, TestingModule } from '@nestjs/testing';
import { JwtModule } from '@nestjs/jwt';
import { AuthService } from './auth.service.js';
import { UsersStore } from '../users/users.store.js';

describe('AuthService', () => {
  let authService: AuthService;
  let store: UsersStore;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [
        JwtModule.register({
          secret: 'test_jwt_secret_key_32_characters_long_minimum',
          signOptions: { expiresIn: '15m' },
        }),
      ],
      providers: [AuthService, UsersStore],
    }).compile();

    authService = module.get<AuthService>(AuthService);
    store = module.get<UsersStore>(UsersStore);
  }, 30000);

  /** Signed-up accounts verify their email/phone once; mimic that for tests about later sign-ins. */
  const markVerified = async (identifier: string) => {
    const u = await store.findUserByIdentifier(identifier);
    await store.updateUser(u!.id, { email_verified_at: new Date().toISOString() });
  };
  /** login() result when a session was issued (fails the test if a code was asked instead). */
  const session = <T extends object>(r: T) => {
    if ('verificationRequired' in r) throw new Error('expected a session, got a code request');
    return r as Exclude<T, { verificationRequired: true }>;
  };

  it('should be defined', () => {
    expect(authService).toBeDefined();
    expect(store).toBeDefined();
  });

  describe('register', () => {
    it('should register a new user, save consents, and generate an OTP', async () => {
      const result = await authService.register({
        email: 'Citizen@Example.com',
        phone: '+919876543210',
        password: 'SecurePassword123!',
      });

      expect(result.user).toBeDefined();
      expect(result.user.email).toBe('citizen@example.com'); // Lowercase rule
      expect(result.user.phone).toBe('+919876543210');

      // Verify consents saved (DPDP Act)
      const consents = await store.getConsentsForUser(result.user.id);
      expect(consents).toHaveLength(2);
      expect(consents.map((c) => c.purpose)).toContain('terms');
      expect(consents.map((c) => c.purpose)).toContain('privacy');

      // Verify password was hashed (never plain text)
      const user = await store.findUserById(result.user.id);
      expect(user?.password_hash).not.toBe('SecurePassword123!');
      expect(user?.password_hash).toMatch(/^\$argon2id\$/);
    });

    it('should reject registration if email already exists', async () => {
      await authService.register({
        email: 'duplicate@example.com',
        password: 'Password123!',
      });

      await expect(
        authService.register({
          email: 'DUPLICATE@EXAMPLE.COM',
          password: 'Password123!',
        }),
      ).rejects.toThrow('already exists');
    });
  });

  describe('login and refresh token flow', () => {
    it('should log in with valid credentials, issue tokens, and refresh properly', async () => {
      await authService.register({
        email: 'user1@example.com',
        password: 'Password123!',
      });

      await markVerified('user1@example.com');
      const loginRes = session(await authService.login({
        identifier: 'user1@example.com',
        password: 'Password123!',
      }));

      expect(loginRes.accessToken).toBeDefined();
      expect(loginRes.refreshToken).toBeDefined();

      // Refresh flow
      const refreshRes = await authService.refreshTokens(loginRes.refreshToken);
      expect(refreshRes.accessToken).toBeDefined();
      expect(refreshRes.newRefreshToken).toBeDefined();
      expect(refreshRes.newRefreshToken).not.toBe(loginRes.refreshToken);

      // Old refresh token must now be revoked
      await expect(
        authService.refreshTokens(loginRes.refreshToken),
      ).rejects.toThrow();

      // Logout flow
      const logoutRes = await authService.logout(refreshRes.newRefreshToken);
      expect(logoutRes.success).toBe(true);

      // Logged out token cannot be used to refresh
      await expect(
        authService.refreshTokens(refreshRes.newRefreshToken),
      ).rejects.toThrow();
    });

    it('keeps other portals signed in on the same browser through login, refresh and logout', async () => {
      await authService.register({ email: 'multi@example.com', password: 'Password123!' });
      await markVerified('multi@example.com');
      const browser = { userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/121.0.0.0', ipAddress: '10.0.0.7' };
      const creds = { identifier: 'multi@example.com', password: 'Password123!' };

      const web = session(await authService.login(creds, browser));
      const services = session(await authService.login(creds, browser)); // same device + IP, other portal

      const webNext = await authService.refreshTokens(web.refreshToken, browser);
      await authService.logout(webNext.newRefreshToken);

      // services never noticed web logging in, refreshing or signing out
      await expect(authService.refreshTokens(services.refreshToken, browser)).resolves.toBeDefined();
    });

    it('should log in using phone number with and without country code', async () => {
      await authService.register({
        phone: '+919876543210',
        password: 'PhonePassword123!',
      });

      // Login with full international phone number (+919876543210)
      await markVerified('+919876543210');
      const resWithCode = session(await authService.login({
        identifier: '+919876543210',
        password: 'PhonePassword123!',
      }));
      expect(resWithCode.accessToken).toBeDefined();
      expect(resWithCode.user.phone).toBe('+919876543210');

      // Login with local 10-digit phone number (9876543210)
      const resWithoutCode = session(await authService.login({
        identifier: '9876543210',
        password: 'PhonePassword123!',
      }));
      expect(resWithoutCode.accessToken).toBeDefined();
      expect(resWithoutCode.user.phone).toBe('+919876543210');
    });

    it('asks for a code only until the account is verified once', async () => {
      await authService.register({ email: 'firsttime@example.com', password: 'Password123!' });
      vi.spyOn(authService as any, 'generate6DigitOtp').mockReturnValue('246810');

      // Never verified (sign-up code skipped): password alone is not enough, a code is sent.
      const first = await authService.login({ identifier: 'firsttime@example.com', password: 'Password123!' });
      expect(first).toEqual({ verificationRequired: true, channel: 'email', sentTo: 'f***@example.com' });

      await authService.verifyPasswordLogin({ identifier: 'firsttime@example.com', password: 'Password123!', code: '246810' });

      // From now on: password only.
      const later = session(await authService.login({ identifier: 'firsttime@example.com', password: 'Password123!' }));
      expect(later.accessToken).toBeDefined();
      vi.restoreAllMocks();
    });

    it('should reject invalid password', async () => {
      await authService.register({
        email: 'user2@example.com',
        password: 'CorrectPassword!',
      });

      await expect(
        authService.login({
          identifier: 'user2@example.com',
          password: 'WrongPassword!',
        }),
      ).rejects.toThrow('Invalid email/phone or password');
    });
  });

  describe('phone codes without SMS set up', () => {
    it('in production, refuses phone-only sign-up and phone codes with a clear message', async () => {
      const env = { ...process.env };
      process.env.NODE_ENV = 'production';
      delete process.env.MSG91_AUTH_KEY;
      try {
        await expect(authService.register({ phone: '+919848012345', password: 'Password123!' })).rejects.toThrow(
          'Please use your email address instead',
        );
        await expect(authService.sendOtp({ target: '+919848012345', purpose: 'verify_phone' } as any)).rejects.toThrow(
          'Text-message codes are not available yet',
        );
      } finally {
        process.env = env;
      }
    });
  });

  describe('cross-site handoff', () => {
    it('trades a code for a session once, and the code is not an access token', async () => {
      const { user } = await authService.register({ email: 'handoff@example.com', password: 'Password123!' });
      const { code } = await authService.createHandoff(user.id);

      const jwt = (authService as any).jwtService;
      await expect(jwt.verifyAsync(code, { secret: 'applyfields_dev_jwt_access_secret_32bytes_min_key' })).rejects.toThrow();

      const result = await authService.redeemHandoff(code, {});
      expect(result.user.id).toBe(user.id);
      expect(result.accessToken).toBeDefined();
      await expect(authService.redeemHandoff(code, {})).rejects.toThrow('already used');
      await expect(authService.redeemHandoff('garbage', {})).rejects.toThrow('expired');
    });
  });

  describe('public code requests (SMS only when it can be used)', () => {
    it('resends a sign-up code only while that email/phone is unverified', async () => {
      await authService.register({ phone: '9876500001', password: 'Password123!' } as any);
      const first = await authService.requestOtp({ target: '9876500001', purpose: 'verify_phone' });
      expect(first.devOtp).toMatch(/^\d{6}$/);

      const u = await store.findUserByIdentifier('9876500001');
      await store.updateUser(u!.id, { phone_verified_at: new Date().toISOString() });
      const again = await authService.requestOtp({ target: '9876500001', purpose: 'verify_phone' });
      expect(again.success).toBe(true);
      expect(again.devOtp).toBeUndefined(); // already verified: nothing sent
    });

    it('sends nothing to numbers without an account, with the same reply', async () => {
      for (const purpose of ['verify_phone', 'reset_password'] as const) {
        const res = await authService.requestOtp({ target: '9000000099', purpose });
        expect(res).toEqual({ success: true, message: 'One-time verification code sent.', target: '9000000099' });
      }
    });

    it('sends a reset code to an existing account', async () => {
      await authService.register({ phone: '9876500002', password: 'Password123!' } as any);
      const res = await authService.requestOtp({ target: '9876500002', purpose: 'reset_password' });
      expect(res.devOtp).toMatch(/^\d{6}$/);
    });
  });

  describe('OTP flow', () => {
    it('should reject invalid OTP codes up to 5 attempts', async () => {
      await authService.sendOtp({
        target: 'test@example.com',
        purpose: 'verify_email',
      });

      // Try 4 incorrect codes
      for (let i = 0; i < 4; i++) {
        await expect(
          authService.verifyOtp({
            target: 'test@example.com',
            purpose: 'verify_email',
            code: '000000',
          }),
        ).rejects.toThrow('Incorrect OTP code');
      }

      // 5th attempt triggers rate limit / max attempts
      await expect(
        authService.verifyOtp({
          target: 'test@example.com',
          purpose: 'verify_email',
          code: '000000',
        }),
      ).rejects.toThrow();
    });
  });

  describe('password + code login (staff)', () => {
    const claims = (jwt: string) => JSON.parse(Buffer.from(jwt.split('.')[1], 'base64url').toString());

    it('needs both the password and the code, and only then issues an mfa session', async () => {
      await authService.register({ phone: '+919000000103', password: 'StaffPass123!' });
      vi.spyOn(authService as any, 'generate6DigitOtp').mockReturnValue('424242');

      await expect(
        authService.startPasswordLogin({ identifier: '9000000103', password: 'wrong' }),
      ).rejects.toThrow('Invalid email/phone or password');

      const start = await authService.startPasswordLogin({ identifier: '9000000103', password: 'StaffPass123!' });
      expect(start).toEqual({ channel: 'sms', sentTo: '******0103' });

      await expect(
        authService.verifyPasswordLogin({ identifier: '9000000103', password: 'StaffPass123!', code: '000000' }),
      ).rejects.toThrow('Incorrect OTP code');

      const res = await authService.verifyPasswordLogin({
        identifier: '9000000103', password: 'StaffPass123!', code: '424242',
      });
      expect(claims(res.accessToken).mfa).toBe(true);

      // mfa survives refresh; a password-only login never gets it
      const refreshed = await authService.refreshTokens(res.refreshToken);
      expect(claims(refreshed.accessToken).mfa).toBe(true);
      const plain = session(await authService.login({ identifier: '9000000103', password: 'StaffPass123!' }));
      expect(claims(plain.accessToken).mfa).toBeUndefined();
      vi.restoreAllMocks();
    });

    it('caps code requests per target (5 per 15 minutes)', async () => {
      for (let i = 0; i < 5; i++) {
        await authService.sendOtp({ target: 'limit@example.com', purpose: 'login' });
      }
      await expect(authService.sendOtp({ target: 'limit@example.com', purpose: 'login' })).rejects.toThrow(
        'Too many codes requested',
      );
    });
  });

  describe('Social and Passkey login', () => {
    const mockTokeninfo = (status: number, body: object) =>
      vi.spyOn(globalThis, 'fetch').mockResolvedValue(
        new Response(JSON.stringify(body), { status }) as any,
      );

    beforeEach(() => {
      process.env.GOOGLE_CLIENT_ID = 'web-client.apps.googleusercontent.com,android-client';
    });
    afterEach(() => {
      vi.restoreAllMocks();
      delete process.env.GOOGLE_CLIENT_ID;
    });

    it('never trusts an email sent by the client without a Google token', async () => {
      await expect(
        authService.socialLogin({ provider: 'google', email: 'super.admin@applyfields.com' }),
      ).rejects.toThrow('Google token is required');
    });

    it('rejects a token Google does not accept (forged / expired)', async () => {
      mockTokeninfo(400, { error: 'invalid_token' });
      await expect(
        authService.socialLogin({ provider: 'google', idToken: 'a.b.c', email: 'victim@x.com' }),
      ).rejects.toThrow('could not be verified');
    });

    it('rejects a valid Google token issued to another app', async () => {
      mockTokeninfo(200, { aud: 'someone-else', email: 'a@gmail.com', email_verified: 'true' });
      await expect(authService.socialLogin({ provider: 'google', idToken: 'a.b.c' })).rejects.toThrow(
        'could not be verified',
      );
    });

    it('signs in a verified Google user with an mfa session', async () => {
      mockTokeninfo(200, {
        aud: 'web-client.apps.googleusercontent.com',
        iss: 'https://accounts.google.com',
        email: 'Karthik.Candidate@gmail.com',
        email_verified: 'true',
        name: 'Karthik Candidate',
        picture: 'https://lh3.googleusercontent.com/a/avatar',
      });
      const res = await authService.socialLogin({ provider: 'google', idToken: 'a.b.c', email: 'ignored@x.com' });

      expect(res.user.email).toBe('karthik.candidate@gmail.com');
      const claims = JSON.parse(Buffer.from(res.accessToken.split('.')[1], 'base64url').toString());
      expect(claims.mfa).toBe(true);
      const profile = await store.getProfile(res.user.id);
      expect(profile?.full_name).toBe('Karthik Candidate');
    });

    it('keeps a blocked account out of Google login', async () => {
      const reg = await authService.register({ email: 'blocked@gmail.com', password: 'Password123!' });
      await store.updateUser(reg.user.id, { status: 'suspended' } as any);

      mockTokeninfo(200, { aud: 'web-client.apps.googleusercontent.com', email: 'blocked@gmail.com', email_verified: 'true' });
      await expect(authService.socialLogin({ provider: 'google', idToken: 'a.b.c' })).rejects.toThrow('not active');
    });

    it('accepts a popup access token whose azp is one of our client IDs', async () => {
      mockTokeninfo(200, { azp: 'android-client', email: 'pop@gmail.com', email_verified: 'true' });
      const res = await authService.socialLogin({ provider: 'google', accessToken: 'ya29.x' });
      expect(res.user.email).toBe('pop@gmail.com');
    });

    it('admin portal Google login never creates an account', async () => {
      mockTokeninfo(200, { aud: 'web-client.apps.googleusercontent.com', email: 'stranger@gmail.com', email_verified: 'true' });
      await expect(
        authService.socialLogin({ provider: 'google', idToken: 'a.b.c', existingOnly: true }),
      ).rejects.toThrow('No ApplyFields account');
      expect(await store.findUserByEmail('stranger@gmail.com')).toBeUndefined();
    });

    it('refuses unsupported social providers', async () => {
      await expect(authService.socialLogin({ provider: 'apple' as any, idToken: 'a.b.c' })).rejects.toThrow(
        'Only Google sign-in is supported',
      );
    });

  });
});
