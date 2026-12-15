import { IsString, IsEmail, IsOptional, IsEnum, MinLength, IsBoolean } from 'class-validator';

export class SignupDto {
  @IsString()
  @IsEmail()
  email: string;

  @IsString()
  fullName: string;

  @IsString()
  password: string;

  @IsOptional()
  @IsEnum(['customer', 'gardener', 'plantdoctor', 'nurseryvendor', 'admin'])
  role?: string;

  @IsString()
  @IsOptional()
  phone?: string;

  @IsBoolean()
  @IsOptional()
  emailNotifications?: boolean;

  @IsBoolean()
  @IsOptional()
  orderUpdates?: boolean;

  @IsBoolean()
  @IsOptional()
  bookingUpdates?: boolean;

  @IsBoolean()
  @IsOptional()
  consultationUpdates?: boolean;
}
