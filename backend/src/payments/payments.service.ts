import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { createHash, randomBytes } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { ProcessPaymentDto } from './dto/process-payment.dto';

function hashToken(token: string) {
  return createHash('sha256').update(token).digest('hex');
}

@Injectable()
export class PaymentsService {
  constructor(
    private prisma: PrismaService,
    private notifications: NotificationsService,
  ) {}

  async processPayment(collectorUserId: string, dto: ProcessPaymentDto) {
    const collector = await this.prisma.collector.findUnique({ where: { userId: collectorUserId } });
    if (!collector) throw new ForbiddenException('Apenas cobradores');

    const trip = await this.prisma.trip.findUnique({
      where: { id: dto.tripId },
      include: { route: true },
    });
    if (!trip) throw new NotFoundException('Viagem não encontrada');
    if (trip.collectorId !== collector.id) throw new ForbiddenException('Viagem não pertence a este cobrador');
    if (trip.status !== 'IN_PROGRESS') throw new BadRequestException('Viagem não está em curso');

    const existing = await this.prisma.payment.findUnique({
      where: { idempotencyKey: dto.idempotencyKey },
      include: { receipt: true },
    });
    if (existing) return { message: 'Pagamento já processado (idempotência)', payment: existing };

    const hash = hashToken(dto.qrToken);
    const qr = await this.prisma.qrCode.findUnique({
      where: { tokenHash: hash },
      include: { passenger: { select: { userId: true } } },
    });
    if (!qr) throw new BadRequestException('QR inválido');
    if (qr.revokedAt) throw new BadRequestException('QR revogado');
    if (qr.usedAt) throw new BadRequestException('QR já utilizado');
    if (qr.expiresAt < new Date()) throw new BadRequestException('QR expirado');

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
    if (!tariff) throw new NotFoundException('Sem tarifa activa');

    const wallet = await this.prisma.wallet.findUnique({ where: { passengerId: qr.passengerId } });
    if (!wallet) throw new NotFoundException('Carteira não encontrada');
    if (wallet.status !== 'ACTIVE') throw new BadRequestException('Carteira inactiva');

    try {
      const result = await this.prisma.$transaction(async (tx) => {
        const claimed = await tx.qrCode.updateMany({
          where: { id: qr.id, usedAt: null, revokedAt: null },
          data: { usedAt: new Date() },
        });
        if (claimed.count === 0) throw new BadRequestException('QR já utilizado');

        const current = await tx.wallet.findUnique({ where: { id: wallet.id } });
        if (!current) throw new NotFoundException('Carteira desapareceu');
        if (current.balance.lt(tariff.amount)) throw new UnprocessableEntityException('Saldo insuficiente');

        const balanceBefore = current.balance;
        const balanceAfter = balanceBefore.minus(tariff.amount);

        const txRecord = await tx.financialTransaction.create({
          data: {
            walletId: wallet.id,
            type: 'PAYMENT',
            amount: tariff.amount,
            currency: tariff.currency,
            status: 'COMPLETED',
            idempotencyKey: dto.idempotencyKey,
            createdByUserId: collectorUserId,
            completedAt: new Date(),
          },
        });

        await tx.ledgerEntry.create({
          data: {
            walletId: wallet.id,
            transactionId: txRecord.id,
            direction: 'DEBIT',
            amount: tariff.amount,
            balanceBefore,
            balanceAfter,
          },
        });

        const upd = await tx.wallet.updateMany({
          where: { id: wallet.id, version: current.version },
          data: { balance: balanceAfter, version: { increment: 1 } },
        });
        if (upd.count === 0) throw new BadRequestException('Conflito de concorrência');

        const payment = await tx.payment.create({
          data: {
            passengerId: qr.passengerId,
            collectorId: collector.id,
            tripId: trip.id,
            tariffId: tariff.id,
            transactionId: txRecord.id,
            qrCodeId: qr.id,
            amount: tariff.amount,
            currency: tariff.currency,
            status: 'CONFIRMED',
            idempotencyKey: dto.idempotencyKey,
            confirmedAt: new Date(),
          },
        });

        const receiptCode = `RCP-${randomBytes(6).toString('hex').toUpperCase()}`;
        const payloadHash = createHash('sha256')
          .update(`${payment.id}|${payment.amount}|${payment.currency}|${payment.confirmedAt?.toISOString()}`)
          .digest('hex');

        const receipt = await tx.receipt.create({
          data: { paymentId: payment.id, code: receiptCode, payloadHash },
        });

        return { payment, receipt };
      });

      // Notificação ao passageiro (fire-and-forget)
      this.notifications
        .create(
          qr.passenger.userId,
          'PAYMENT_CONFIRMED',
          'Pagamento confirmado',
          `${trip.route.name}: −${tariff.amount} ${tariff.currency}. Comprovativo ${result.receipt.code}.`,
        )
        .catch(() => {});

      return {
        message: 'Pagamento confirmado',
        payment: result.payment,
        receipt: result.receipt,
        wallet: await this.prisma.wallet.findUnique({ where: { id: wallet.id } }),
      };
    } catch (error: any) {
      if (error?.code === 'P2002') {
        const dup = await this.prisma.payment.findUnique({
          where: { idempotencyKey: dto.idempotencyKey },
          include: { receipt: true },
        });
        return { message: 'Pagamento já processado (idempotência)', payment: dup };
      }
      throw error;
    }
  }

  async getMyPayments(userId: string) {
    const passenger = await this.prisma.passenger.findUnique({ where: { userId } });
    if (!passenger) throw new NotFoundException('Passageiro não encontrado');
    return this.prisma.payment.findMany({
      where: { passengerId: passenger.id },
      include: {
        receipt: true,
        tariff: true,
        trip: { include: { route: true } },
        collector: { include: { user: { select: { name: true } } } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getReceipt(paymentId: string, userId: string, role: string) {
    const payment = await this.prisma.payment.findUnique({
      where: { id: paymentId },
      include: {
        receipt: true,
        passenger: { include: { user: { select: { name: true, email: true } } } },
        collector: { include: { user: { select: { name: true } } } },
        tariff: true,
        trip: { include: { route: true, vehicle: true } },
      },
    });
    if (!payment) throw new NotFoundException('Pagamento não encontrado');
    if (role === 'PASSENGER' && payment.passenger.userId !== userId) {
      throw new ForbiddenException('Sem acesso a este comprovativo');
    }
    return payment;
  }

  async getAllPayments() {
    return this.prisma.payment.findMany({
      include: { receipt: true, tariff: true, trip: { include: { route: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }
}
