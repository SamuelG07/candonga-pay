import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { TopupDto } from './dto/topup.dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class WalletService {
  constructor(private prisma: PrismaService) {}

  async getMyWallet(userId: string) {
    const passenger = await this.prisma.passenger.findUnique({
      where: { userId },
      include: { wallet: true },
    });
    if (!passenger || !passenger.wallet) {
      throw new NotFoundException('Carteira não encontrada');
    }
    return passenger.wallet;
  }

  async topup(userId: string, dto: TopupDto) {
    const passenger = await this.prisma.passenger.findUnique({
      where: { userId },
      include: { wallet: true },
    });
    if (!passenger || !passenger.wallet) {
      throw new NotFoundException('Carteira não encontrada');
    }

    const wallet = passenger.wallet;

    // Idempotência: verificar se esta chave já foi usada
    const existing = await this.prisma.financialTransaction.findUnique({
      where: { idempotencyKey: dto.idempotencyKey },
    });
    if (existing) {
      return {
        message: 'Recarga já processada (idempotência)',
        transactionId: existing.id,
        wallet: await this.getMyWallet(userId),
      };
    }

    const result = await this.prisma.$transaction(async (tx) => {
      const current = await tx.wallet.findUnique({
        where: { id: wallet.id },
      });
      if (!current) {
        throw new NotFoundException('Carteira não encontrada');
      }

      const balanceBefore = current.balance;
      const balanceAfter = balanceBefore.plus(dto.amount);

      // Criar a transaction
      const txRecord = await tx.financialTransaction.create({
        data: {
          walletId: wallet.id,
          type: 'TOPUP',
          amount: new Prisma.Decimal(dto.amount),
          status: 'COMPLETED',
          idempotencyKey: dto.idempotencyKey,
          createdByUserId: userId,
          completedAt: new Date(),
        },
      });

      // Criar o ledger entry
      await tx.ledgerEntry.create({
        data: {
          walletId: wallet.id,
          transactionId: txRecord.id,
          direction: 'CREDIT',
          amount: new Prisma.Decimal(dto.amount),
          balanceBefore,
          balanceAfter,
        },
      });

      // Actualizar o saldo
      await tx.wallet.update({
        where: { id: wallet.id },
        data: {
          balance: balanceAfter,
          version: { increment: 1 },
        },
      });

      return txRecord;
    });

    return {
      message: 'Recarga simulada concluída',
      transactionId: result.id,
      amount: dto.amount,
      wallet: await this.getMyWallet(userId),
    };
  }

  async getMyTransactions(userId: string) {
    const passenger = await this.prisma.passenger.findUnique({
      where: { userId },
      include: { wallet: true },
    });
    if (!passenger || !passenger.wallet) {
      throw new NotFoundException('Carteira não encontrada');
    }

    const entries = await this.prisma.ledgerEntry.findMany({
      where: { walletId: passenger.wallet.id },
      orderBy: { createdAt: 'desc' },
      include: {
        transaction: {
          select: {
            type: true,
            status: true,
            createdAt: true,
          },
        },
      },
    });

    return entries.map((e) => ({
      id: e.id,
      date: e.createdAt,
      type: e.transaction.type,
      direction: e.direction,
      amount: e.amount,
      balanceBefore: e.balanceBefore,
      balanceAfter: e.balanceAfter,
      status: e.transaction.status,
    }));
  }
}
