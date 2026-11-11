import { IsNumber, IsOptional, IsPositive, IsString, IsUUID } from 'class-validator';

export class CreateTariffDto {
  @IsUUID() routeId: string;
  @IsNumber() @IsPositive() amount: number;
  @IsOptional() @IsString() currency?: string;
}

