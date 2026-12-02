import { IsEmail, IsString, Matches, MaxLength, MinLength } from 'class-validator';

export class LoginDto {
  @IsEmail() email!: string;
  @IsString() @MinLength(8)
  @Matches(/^(?=.*[A-Za-z])(?=.*\d).{8,}$/, { message: 'Password must contain a letter and a number' })
  password!: string;
}

export class SignupDto extends LoginDto {
  @IsString() @MinLength(2) @MaxLength(80) name!: string;
}
