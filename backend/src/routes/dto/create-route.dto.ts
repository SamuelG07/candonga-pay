import { IsNotEmpty, IsString } from 'class-validator';

export class CreateRouteDto {
  @IsString() @IsNotEmpty() name: string;
  @IsString() @IsNotEmpty() origin: string;
  @IsString() @IsNotEmpty() destination: string;
}
