import { IsUUID } from 'class-validator';

export class CreateTripDto {
  @IsUUID() routeId: string;
  @IsUUID() vehicleId: string;
  @IsUUID() collectorId: string;
}
