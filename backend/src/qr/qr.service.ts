import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { createHash, randomBytes } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';

const TTL_MS = 5 * 60 * 1000; // 5 minutos

function hashToken(token: string) {
  return createHash('sha256').update(token).digest('hex');
}

@Injectable()
export class QrService {
  constructor(private prisma: PrismaService) {}

  async generateForPassenger(userId: string) {
    const passenger = await this.prisma.passenger.findUnique({
      where: { userId },
    });
    if (!passenger) throw new NotFoundException('Passageiro não encontrado');

    // Revogar QRs anteriores não usados deste passageiro
    await this.prisma.qrCode.updateMany({
      where: {
        passengerId: passenger.id,
        usedAt: null,
        revokedAt: null,
      },
      data: { revokedAt: new Date() },
    });

    const rawToken = randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + TTL_MS);

    await this.prisma.qrCode.create({
      data: {
        passengerId: passenger.id,
        tokenHash: hashToken(rawToken),
        purpose: 'IDENTIFICATION',
        expiresAt,
      },
    });

    return {
      token: rawToken,
      expiresAt,
      ttlSeconds: TTL_MS / 1000,
    };
  }

  async resolveToken(rawToken: string, collectorUserId: string) {
    // Confirmar que quem chama é um cobrador activo
    const collector = await this.prisma.collector.findUnique({
      where: { userId: collectorUserId },
    });
    if (!collector) throw new ForbiddenException('Apenas cobradores podem ler QR');

    const hash = hashToken(rawToken);
    const qr = await this.prisma.qrCode.findUnique({
      where: { tokenHash: hash },
      include: {
        passenger: {
          include: {
            user: { select: { name: true } },
            wallet: { select: { balance: true, currency: true, status: true } },
          },
        },
      },
    });

    if (!qr) throw new BadRequestException('QR inválido');
    if (qr.revokedAt) throw new BadRequestException('QR revogado');
    if (qr.usedAt) throw new BadRequestException('QR já utilizado');
    if (qr.expiresAt < new Date()) throw new BadRequestException('QR expirado');

    return {
      qrCodeId: qr.id,
      passengerId: qr.passengerId,
      passengerName: qr.passenger.user.name,
      walletBalance: qr.passenger.wallet?.balance ?? 0,
      walletCurrency: qr.passenger.wallet?.currency ?? 'AOA',
      walletStatus: qr.passenger.wallet?.status ?? 'ACTIVE',
      expiresAt: qr.expiresAt,
    };
  }
}
