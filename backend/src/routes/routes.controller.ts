import {
  Body, Controller, Get, Param, Patch, Post, UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { UserRole } from '@prisma/client';
import { RoutesService } from './routes.service';
import { CreateRouteDto } from './dto/create-route.dto';

@Controller('routes')
export class RoutesController {
  constructor(private routes: RoutesService) {}

  // PÚBLICO — qualquer visitante pode ver as rotas activas (landing page)
  @Get('public')
  findPublic() {
    return this.routes.findPublic();
  }

  // A partir daqui, tudo requer JWT
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Get()
  findAll() { return this.routes.findAll(); }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Get('live')
  @Roles(UserRole.ADMIN, UserRole.PASSENGER, UserRole.COLLECTOR)
  liveAll() { return this.routes.getLiveAll(); }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Get(':id')
  findOne(@Param('id') id: string) { return this.routes.findOne(id); }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Get(':id/live')
  @Roles(UserRole.ADMIN, UserRole.PASSENGER, UserRole.COLLECTOR)
  live(@Param('id') id: string) { return this.routes.getLiveRoute(id); }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Post()
  @Roles(UserRole.ADMIN)
  create(@Body() dto: CreateRouteDto) { return this.routes.create(dto); }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Patch(':id')
  @Roles(UserRole.ADMIN)
  update(@Param('id') id: string, @Body() dto: Partial<CreateRouteDto>) {
    return this.routes.update(id, dto);
  }
}
