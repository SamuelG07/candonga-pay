import { IsUUID } from 'class-validator';

export class StartTripDto {
  @IsUUID() routeId: string;
  @IsUUID() vehicleId: string;
}
