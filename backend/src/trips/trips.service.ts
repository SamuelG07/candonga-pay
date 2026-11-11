import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTripDto } from './dto/create-trip.dto';

@Injectable()
export class TripsService {
  constructor(private prisma: PrismaService) {}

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
    const collector = await this.prisma.collector.findUnique({
      where: { userId },
    });
    if (!collector) throw new NotFoundException('Cobrador não encontrado');

    return this.prisma.trip.findFirst({
      where: { collectorId: collector.id, status: 'IN_PROGRESS' },
      include: { route: true, vehicle: true },
      orderBy: { startedAt: 'desc' },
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

  async end(id: string) {
    const t = await this.findOne(id);
    if (t.status !== 'IN_PROGRESS') {
      throw new BadRequestException('Viagem não está em IN_PROGRESS');
    }
    return this.prisma.trip.update({
      where: { id },
      data: { status: 'COMPLETED', endedAt: new Date() },
    });
  }
}
