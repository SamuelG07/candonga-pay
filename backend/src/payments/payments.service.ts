import {
  BadRequestException, ForbiddenException, Injectable, NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { createHash, randomBytes } from 'crypto';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { ProcessPaymentDto } from './dto/process-payment.dto';

const hashToken = (t: string) => createHash('sha256').update(t).digest('hex');

@Injectable()
export class PaymentsService {
  constructor(
    private prisma: PrismaService,
    private notifications: NotificationsService,
  ) {}

  async processPayment(passengerUserId: string, dto: ProcessPaymentDto) {
    const passenger = await this.prisma.passenger.findUnique({ where: { userId: passengerUserId } });
    if (!passenger) throw new ForbiddenException('Apenas passageiros');

    const existing = await this.prisma.payment.findUnique({
      where: { idempotencyKey: dto.idempotencyKey },
      include: { receipt: true },
    });
    if (existing) return { message: 'Pagamento já processado (idempotência)', payment: existing };

    const qr = await this.prisma.qrCode.findUnique({
      where: { tokenHash: hashToken(dto.qrToken) },
    });
    if (!qr) throw new BadRequestException('QR inválido');
    if (qr.revokedAt) throw new BadRequestException('QR revogado');
    if (qr.usedAt) throw new BadRequestException('QR já utilizado');
    if (qr.expiresAt < new Date()) throw new BadRequestException('QR expirado');

    const trip = await this.prisma.trip.findFirst({
      where: { collectorId: qr.collectorId, status: 'IN_PROGRESS' },
      include: { route: true },
      orderBy: { startedAt: 'desc' },
    });
    if (!trip) throw new BadRequestException('Sem viagem em curso');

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

    const passengerWallet = await this.prisma.wallet.findUnique({ where: { passengerId: passenger.id } });
    const collectorWallet = await this.prisma.wallet.findUnique({ where: { collectorId: qr.collectorId } });
    if (!passengerWallet) throw new NotFoundException('Carteira do passageiro não encontrada');
    if (!collectorWallet) throw new NotFoundException('Carteira do cobrador não encontrada');

    try {
      const result = await this.prisma.$transaction(async (tx) => {
        const claimed = await tx.qrCode.updateMany({
          where: { id: qr.id, usedAt: null, revokedAt: null },
          data: { usedAt: new Date() },
        });
        if (claimed.count === 0) throw new BadRequestException('QR já utilizado');

        const pW = await tx.wallet.findUnique({ where: { id: passengerWallet.id } });
        const cW = await tx.wallet.findUnique({ where: { id: collectorWallet.id } });
        if (!pW || !cW) throw new NotFoundException('Carteira desapareceu');
        if (pW.balance.lt(tariff.amount)) throw new UnprocessableEntityException('Saldo insuficiente');

        const pBefore = pW.balance;
        const pAfter = pBefore.minus(tariff.amount);
        const cBefore = cW.balance;
        const cAfter = cBefore.plus(tariff.amount);

        const txP = await tx.financialTransaction.create({
          data: {
            walletId: pW.id,
            type: 'PAYMENT',
            amount: tariff.amount,
            currency: tariff.currency,
            status: 'COMPLETED',
            idempotencyKey: dto.idempotencyKey,
            createdByUserId: passengerUserId,
            completedAt: new Date(),
          },
        });

        const txC = await tx.financialTransaction.create({
          data: {
            walletId: cW.id,
            type: 'PAYMENT',
            amount: tariff.amount,
            currency: tariff.currency,
            status: 'COMPLETED',
            idempotencyKey: `${dto.idempotencyKey}-c`,
            createdByUserId: passengerUserId,
            completedAt: new Date(),
          },
        });

        await tx.ledgerEntry.create({
          data: {
            walletId: pW.id,
            transactionId: txP.id,
            direction: 'DEBIT',
            amount: tariff.amount,
            balanceBefore: pBefore,
            balanceAfter: pAfter,
          },
        });
        await tx.ledgerEntry.create({
          data: {
            walletId: cW.id,
            transactionId: txC.id,
            direction: 'CREDIT',
            amount: tariff.amount,
            balanceBefore: cBefore,
            balanceAfter: cAfter,
          },
        });

        const updP = await tx.wallet.updateMany({
          where: { id: pW.id, version: pW.version },
          data: { balance: pAfter, version: { increment: 1 } },
        });
        if (updP.count === 0) throw new BadRequestException('Conflito passageiro');
        const updC = await tx.wallet.updateMany({
          where: { id: cW.id, version: cW.version },
          data: { balance: cAfter, version: { increment: 1 } },
        });
        if (updC.count === 0) throw new BadRequestException('Conflito cobrador');

        const payment = await tx.payment.create({
          data: {
            passengerId: passenger.id,
            collectorId: qr.collectorId,
            tripId: trip.id,
            tariffId: tariff.id,
            transactionId: txP.id,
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

      this.notifications.create(
        passengerUserId,
        'PAYMENT_CONFIRMED',
        'Pagamento confirmado',
        `${trip.route.name}: −${tariff.amount} ${tariff.currency}. Comprovativo ${result.receipt.code}.`,
      ).catch(() => {});

      return {
        message: 'Pagamento confirmado',
        payment: result.payment,
        receipt: result.receipt,
        walletPassenger: await this.prisma.wallet.findUnique({ where: { id: passengerWallet.id } }),
        walletCollector: await this.prisma.wallet.findUnique({ where: { id: collectorWallet.id } }),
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
        receipt: true, tariff: true,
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
