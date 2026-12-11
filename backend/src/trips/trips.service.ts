import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { CreateTripDto } from './dto/create-trip.dto';

@Injectable()
export class TripsService {
  constructor(private prisma: PrismaService, private audit: AuditService) {}

  findAll() {
    return this.prisma.trip.findMany({
      include: { route: true, vehicle: true, collector: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const t = await this.prisma.trip.findUnique({
      where: { id },
      include: { route: true, vehicle: true, collector: true },
    });
    if (!t) throw new NotFoundException('Viagem não encontrada');
    return t;
  }

  async getActiveForCollector(userId: string) {
    const collector = await this.prisma.collector.findUnique({ where: { userId } });
    if (!collector) throw new NotFoundException('Cobrador não encontrado');
    return this.prisma.trip.findFirst({
      where: { collectorId: collector.id, status: 'IN_PROGRESS' },
      include: { route: true, vehicle: true },
      orderBy: { startedAt: 'desc' },
    });
  }

  async startMine(userId: string, routeId: string, vehicleId: string) {
    const collector = await this.prisma.collector.findUnique({ where: { userId } });
    if (!collector) throw new NotFoundException('Cobrador não encontrado');

    const active = await this.prisma.trip.findFirst({
      where: { collectorId: collector.id, status: 'IN_PROGRESS' },
    });
    if (active) {
      throw new BadRequestException('Já tens uma viagem em curso. Termina-a primeiro.');
    }

    const route = await this.prisma.route.findUnique({ where: { id: routeId } });
    if (!route || route.status !== 'ACTIVE') {
      throw new NotFoundException('Rota não encontrada ou inactiva');
    }

    const vehicle = await this.prisma.vehicle.findUnique({ where: { id: vehicleId } });
    if (!vehicle) throw new NotFoundException('Veículo não encontrado');

    return this.prisma.trip.create({
      data: {
        routeId,
        vehicleId,
        collectorId: collector.id,
        status: 'IN_PROGRESS',
        startedAt: new Date(),
      },
      include: { route: true, vehicle: true },
    });
  }

  async getHistory(userId: string) {
    const collector = await this.prisma.collector.findUnique({ where: { userId } });
    if (!collector) throw new NotFoundException('Cobrador não encontrado');

    const trips = await this.prisma.trip.findMany({
      where: {
        collectorId: collector.id,
        status: { in: ['COMPLETED', 'CANCELLED'] },
      },
      include: {
        route: true,
        vehicle: true,
        payments: {
          where: { status: 'CONFIRMED' },
          select: { amount: true },
        },
      },
      orderBy: { startedAt: 'desc' },
      take: 50,
    });

    return trips.map((t) => {
      const total = t.payments.reduce((s, p) => s + Number(p.amount), 0);
      return {
        id: t.id,
        route: t.route.name,
        vehicle: t.vehicle.plate,
        status: t.status,
        startedAt: t.startedAt,
        endedAt: t.endedAt,
        durationMin:
          t.startedAt && t.endedAt
            ? Math.round((new Date(t.endedAt).getTime() - new Date(t.startedAt).getTime()) / 60000)
            : null,
        paymentCount: t.payments.length,
        total,
      };
    });
  }

  create(dto: CreateTripDto) {
    return this.prisma.trip.create({
      data: { ...dto, status: 'SCHEDULED' },
      include: { route: true, vehicle: true, collector: true },
    });
  }

  async start(id: string) {
    const t = await this.findOne(id);
    if (t.status !== 'SCHEDULED') {
      throw new BadRequestException('Viagem não está em SCHEDULED');
    }
    return this.prisma.trip.update({
      where: { id },
      data: { status: 'IN_PROGRESS', startedAt: new Date() },
    });
  }

  async end(id: string, actorUserId?: string) {
    const t = await this.findOne(id);
    if (t.status !== 'IN_PROGRESS') {
      throw new BadRequestException('Viagem não está em IN_PROGRESS');
    }
    const updated = await this.prisma.trip.update({
      where: { id },
      data: { status: 'COMPLETED', endedAt: new Date() },
    });
    await this.audit.log({
      actorUserId: actorUserId ?? null,
      action: 'TRIP_ENDED',
      entity: 'Trip',
      entityId: id,
      metadata: { routeId: t.routeId, collectorId: t.collectorId },
    });
    return updated;
  }
}
