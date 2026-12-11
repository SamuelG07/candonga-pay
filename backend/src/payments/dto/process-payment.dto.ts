import { IsNotEmpty, IsString, IsUUID } from 'class-validator';

export class ProcessPaymentDto {
  @IsString() @IsNotEmpty() qrToken: string;
  @IsUUID() tripId: string;
  @IsString() @IsNotEmpty() idempotencyKey: string;
}
