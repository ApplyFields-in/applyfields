import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';

export class DeleteAccountDto {
  @IsOptional()
  @IsString()
  password?: string;

  @IsOptional()
  @IsString()
  code?: string;

  /** Optional "why are you leaving" choice (e.g. too_many_notifications). Free string on purpose:
   *  a list mismatch with the web must never block someone deleting their account. */
  @IsOptional()
  @IsString()
  @MaxLength(40)
  reason?: string;

  /** Optional short comment from the deletion form. */
  @IsOptional()
  @IsString()
  @MaxLength(500)
  feedback?: string;
}

export class StartChangeContactDto {
  @IsIn(['email', 'phone'])
  type: 'email' | 'phone';

  @IsString()
  value: string;
}

export class VerifyChangeContactDto {
  @IsIn(['email', 'phone'])
  type: 'email' | 'phone';

  @IsString()
  value: string;

  @IsString()
  code: string;
}
