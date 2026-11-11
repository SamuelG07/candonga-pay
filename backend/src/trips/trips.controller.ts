import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { UserRole } from '@prisma/client';
import { TripsService } from './trips.service';
import { CreateTripDto } from './dto/create-trip.dto';

@Controller('trips')
@UseGuards(JwtAuthGuard, RolesGuard)
export class TripsController {
  constructor(private trips: TripsService) {}

  @Get()
  @Roles(UserRole.ADMIN)
  findAll() {
    return this.trips.findAll();
  }

  @Get('me')
  @Roles(UserRole.COLLECTOR)
  getMine(@Req() req: any) {
    return this.trips.getActiveForCollector(req.user.id);
  }

  @Get(':id')
  @Roles(UserRole.ADMIN, UserRole.COLLECTOR)
  findOne(@Param('id') id: string) {
    return this.trips.findOne(id);
  }

  @Post()
  @Roles(UserRole.ADMIN)
  create(@Body() dto: CreateTripDto) {
    return this.trips.create(dto);
  }

  @Post(':id/start')
  @Roles(UserRole.COLLECTOR, UserRole.ADMIN)
  start(@Param('id') id: string) {
    return this.trips.start(id);
  }

  @Post(':id/end')
  @Roles(UserRole.COLLECTOR, UserRole.ADMIN)
  end(@Param('id') id: string) {
    return this.trips.end(id);
  }
}
