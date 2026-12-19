import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
  ValidateIf,
} from 'class-validator';

export class RegisterDto {
  @IsOptional()
  @IsString()
  @MaxLength(100, { message: 'Name must be at most 100 characters' })
  fullName?: string;

  /** Cloudflare Turnstile token; required once TURNSTILE_SECRET_KEY is set. */
  @IsOptional()
  @IsString()
  @MaxLength(4096)
  captchaToken?: string;

  @IsOptional()
  @IsEmail({}, { message: 'Invalid email address' })
  email?: string;

  @IsOptional()
  @Matches(/^\+[1-9][0-9]{7,14}$/, {
    message:
      'Phone number must be in international format with country code (e.g. +91XXXXXXXXXX)',
  })
  phone?: string;

  @IsNotEmpty({ message: 'Password is required' })
  @IsString()
  @MinLength(8, { message: 'Password must be at least 8 characters long' })
  password!: string;

  @ValidateIf((o) => !o.email && !o.phone)
  @IsNotEmpty({ message: 'Either email or phone is required' })
  identifierCheck?: string;
}
