import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { UserRole } from '@prisma/client';
import { TariffsService } from './tariffs.service';
import { CreateTariffDto } from './dto/create-tariff.dto';

@Controller('tariffs')
@UseGuards(JwtAuthGuard, RolesGuard)
export class TariffsController {
  constructor(private tariffs: TariffsService) {}

  @Get()
  findAll(@Query('routeId') routeId?: string) {
    return this.tariffs.findAll(routeId);
  }

  @Post()
  @Roles(UserRole.ADMIN)
  create(@Body() dto: CreateTariffDto) {
    return this.tariffs.create(dto);
  }
}
