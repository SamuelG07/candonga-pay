import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, PrismaClient } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTariffDto } from './dto/create-tariff.dto';

@Injectable()
export class TariffsService {
  constructor(private prisma: PrismaService) {}

  findAll(routeId?: string) {
    return this.prisma.tariff.findMany({
      where: routeId ? { routeId } : undefined,
      orderBy: { validFrom: 'desc' },
    });
  }

  async getActiveForRoute(routeId: string) {
    const now = new Date();
    const tariff = await this.prisma.tariff.findFirst({
      where: {
        routeId,
        status: 'ACTIVE',
        validFrom: { lte: now },
        OR: [{ validTo: null }, { validTo: { gt: now } }],
      },
      orderBy: { validFrom: 'desc' },
    });
    if (!tariff) throw new NotFoundException('Sem tarifa activa para esta rota');
    return tariff;
  }

  async create(dto: CreateTariffDto) {
    // Desactivar tarifas antigas da mesma rota
    await this.prisma.tariff.updateMany({
      where: { routeId: dto.routeId, status: 'ACTIVE' },
      data: { status: 'INACTIVE', validTo: new Date() },
    });

    return this.prisma.tariff.create({
      data: {
        routeId: dto.routeId,
        amount: new Prisma.Decimal(dto.amount),
        currency: dto.currency ?? 'AOA',
        validFrom: new Date(),
        status: 'ACTIVE',
      },
    });
  }
}
