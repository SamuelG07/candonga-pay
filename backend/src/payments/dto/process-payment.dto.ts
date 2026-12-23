import { IsNotEmpty, IsString } from 'class-validator';

export class ProcessPaymentDto {
  @IsString() @IsNotEmpty() qrToken: string;
  @IsString() @IsNotEmpty() idempotencyKey: string;
}
