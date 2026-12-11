import { IsString, Length, MinLength } from 'class-validator';

export class ResetPasswordDto {
  @IsString()
  @Length(6, 6, { message: 'O código deve ter 6 dígitos' })
  code: string;

  @IsString()
  @MinLength(6)
  newPassword: string;
}
