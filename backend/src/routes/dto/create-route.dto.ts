import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateRouteDto {
  @IsString() @IsNotEmpty() name: string;
  @IsString() @IsNotEmpty() origin: string;
  @IsString() @IsNotEmpty() destination: string;

  @IsOptional() @IsNumber() originLat?: number;
  @IsOptional() @IsNumber() originLng?: number;
  @IsOptional() @IsNumber() destinationLat?: number;
  @IsOptional() @IsNumber() destinationLng?: number;
}
