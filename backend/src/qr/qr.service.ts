import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { createHash, randomBytes } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';

const TTL_MS = 5 * 60 * 1000;
const hashToken = (t: string) => createHash('sha256').update(t).digest('hex');

@Injectable()
export class QrService {
  constructor(private prisma: PrismaService) {}

  async generateForCollector(userId: string) {
    const collector = await this.prisma.collector.findUnique({ where: { userId } });
    if (!collector) throw new NotFoundException('Cobrador não encontrado');

    const activeTrip = await this.prisma.trip.findFirst({
      where: { collectorId: collector.id, status: 'IN_PROGRESS' },
    });
    if (!activeTrip) throw new BadRequestException('Sem viagem em curso');

    await this.prisma.qrCode.updateMany({
      where: { collectorId: collector.id, usedAt: null, revokedAt: null },
      data: { revokedAt: new Date() },
    });

    const rawToken = randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + TTL_MS);

    await this.prisma.qrCode.create({
      data: {
        collectorId: collector.id,
        tokenHash: hashToken(rawToken),
        purpose: 'IDENTIFICATION',
        expiresAt,
      },
    });

    return { token: rawToken, expiresAt, ttlSeconds: TTL_MS / 1000, tripId: activeTrip.id };
  }

  async resolveToken(rawToken: string, passengerUserId: string) {
    const passenger = await this.prisma.passenger.findUnique({
      where: { userId: passengerUserId },
      include: { wallet: true },
    });
    if (!passenger) throw new ForbiddenException('Apenas passageiros podem ler QR');

    const qr = await this.prisma.qrCode.findUnique({
      where: { tokenHash: hashToken(rawToken) },
      include: {
        collector: { include: { user: { select: { name: true } } } },
      },
    });
    if (!qr) throw new BadRequestException('QR inválido');
    if (qr.revokedAt) throw new BadRequestException('QR revogado');
    if (qr.usedAt) throw new BadRequestException('QR já utilizado');
    if (qr.expiresAt < new Date()) throw new BadRequestException('QR expirado');

    const trip = await this.prisma.trip.findFirst({
      where: { collectorId: qr.collectorId, status: 'IN_PROGRESS' },
      include: { route: true, vehicle: true },
      orderBy: { startedAt: 'desc' },
    });
    if (!trip) throw new BadRequestException('Sem viagem activa');

    const now = new Date();
    const tariff = await this.prisma.tariff.findFirst({
      where: {
        routeId: trip.routeId,
        status: 'ACTIVE',
        validFrom: { lte: now },
        OR: [{ validTo: null }, { validTo: { gt: now } }],
      },
      orderBy: { validFrom: 'desc' },
    });
    if (!tariff) throw new BadRequestException('Sem tarifa activa');

    return {
      qrCodeId: qr.id,
      collectorId: qr.collectorId,
      collectorName: qr.collector.user.name,
      tripId: trip.id,
      routeName: trip.route.name,
      vehiclePlate: trip.vehicle.plate,
      amount: tariff.amount,
      currency: tariff.currency,
      passengerBalance: passenger.wallet?.balance ?? 0,
      expiresAt: qr.expiresAt,
    };
  }
}
