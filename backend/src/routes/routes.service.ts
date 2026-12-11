import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateRouteDto } from './dto/create-route.dto';

const TRIP_DURATION_MS = 30 * 60 * 1000; // 30 min estimados

@Injectable()
export class RoutesService {
  constructor(private prisma: PrismaService) {}

  findAll() {
    return this.prisma.route.findMany({ orderBy: { createdAt: 'desc' } });
  }

  findPublic() {
    return this.prisma.route.findMany({
      where: { status: 'ACTIVE' },
      select: {
        id: true,
        name: true,
        origin: true,
        destination: true,
        status: true,
      },
      orderBy: { name: 'asc' },
      take: 6,
    });
  }

  async findOne(id: string) {
    const route = await this.prisma.route.findUnique({ where: { id } });
    if (!route) throw new NotFoundException('Rota não encontrada');
    return route;
  }

  create(dto: CreateRouteDto) {
    return this.prisma.route.create({ data: dto });
  }

  async update(id: string, dto: Partial<CreateRouteDto>) {
    await this.findOne(id);
    return this.prisma.route.update({ where: { id }, data: dto });
  }

  async getLiveRoute(id: string) {
    const route = await this.findOne(id);

    const trips = await this.prisma.trip.findMany({
      where: { routeId: id, status: 'IN_PROGRESS' },
      include: {
        vehicle: true,
        collector: { include: { user: { select: { name: true } } } },
      },
    });

    const now = Date.now();

    const vehicles = trips
      .map((t) => {
        if (!t.startedAt || route.originLat == null || route.destinationLat == null) return null;
        const elapsed = now - new Date(t.startedAt).getTime();
        const p = Math.max(0, Math.min(1, elapsed / TRIP_DURATION_MS));
        return {
          tripId: t.id,
          plate: t.vehicle.plate,
          collector: t.collector.user.name,
          progress: p,
          lat: route.originLat! + (route.destinationLat! - route.originLat!) * p,
          lng: route.originLng! + (route.destinationLng! - route.originLng!) * p,
          startedAt: t.startedAt,
          etaMinutes: Math.max(0, Math.round(((1 - p) * TRIP_DURATION_MS) / 60000)),
        };
      })
      .filter(Boolean);

    return { route, vehicles };
  }

  async getLiveAll() {
    const routes = await this.prisma.route.findMany({
      where: {
        originLat: { not: null },
        destinationLat: { not: null },
      },
    });

    const all = await Promise.all(routes.map((r) => this.getLiveRoute(r.id)));
    return all;
  }
}
