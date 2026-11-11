import { Body, Controller, Post, Req, UseGuards } from '@nestjs/common';
import { IsNotEmpty, IsString } from 'class-validator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { UserRole } from '@prisma/client';
import { QrService } from './qr.service';

class ResolveQrDto {
  @IsString() @IsNotEmpty() qrToken: string;
}

@Controller('qr')
@UseGuards(JwtAuthGuard, RolesGuard)
export class QrController {
  constructor(private qr: QrService) {}

  @Post('me')
  @Roles(UserRole.PASSENGER)
  generate(@Req() req: any) {
    return this.qr.generateForPassenger(req.user.id);
  }

  @Post('resolve')
  @Roles(UserRole.COLLECTOR)
  resolve(@Req() req: any, @Body() dto: ResolveQrDto) {
    return this.qr.resolveToken(dto.qrToken, req.user.id);
  }
}
