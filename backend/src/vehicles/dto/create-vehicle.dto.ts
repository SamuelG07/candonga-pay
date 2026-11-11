import { IsInt, IsNotEmpty, IsOptional, IsPositive, IsString } from 'class-validator';

export class CreateVehicleDto {
  @IsString() @IsNotEmpty() plate: string;
  @IsOptional() @IsString() model?: string;
  @IsOptional() @IsInt() @IsPositive() capacity?: number;
}
