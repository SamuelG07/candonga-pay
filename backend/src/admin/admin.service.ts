import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UserRole, UserStatus } from '@prisma/client';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  async financialReport(from?: string, to?: string) {
    const dateFilter =
      from || to
        ? {
            createdAt: {
              ...(from ? { gte: new Date(from) } : {}),
              ...(to ? { lte: new Date(to) } : {}),
            },
          }
        : {};

    const [payments, topups] = await Promise.all([
      this.prisma.payment.findMany({
        where: { status: 'CONFIRMED', ...dateFilter },
        include: { tariff: true, trip: { include: { route: true } } },
      }),
      this.prisma.financialTransaction.findMany({
        where: { type: 'TOPUP', status: 'COMPLETED', ...dateFilter },
      }),
    ]);

    const revenueByRoute: Record<string, { route: string; total: number; count: number }> = {};
    let totalRevenue = 0;

    for (const p of payments) {
      const routeName = p.trip.route.name;
      const amount = Number(p.amount);
      totalRevenue += amount;
      if (!revenueByRoute[routeName]) {
        revenueByRoute[routeName] = { route: routeName, total: 0, count: 0 };
      }
      revenueByRoute[routeName].total += amount;
      revenueByRoute[routeName].count += 1;
    }

    const totalTopups = topups.reduce((s, t) => s + Number(t.amount), 0);

    return {
      period: { from: from ?? null, to: to ?? null },
      totalRevenue,
      totalPayments: payments.length,
      averageTicket: payments.length ? totalRevenue / payments.length : 0,
      totalTopups,
      revenueByRoute: Object.values(revenueByRoute),
    };
  }

  async operationalReport() {
    const [users, passengers, collectors, routes, vehicles, trips, payments, wallets] =
      await Promise.all([
        this.prisma.user.count(),
        this.prisma.passenger.count(),
        this.prisma.collector.count(),
        this.prisma.route.count(),
        this.prisma.vehicle.count(),
        this.prisma.trip.count(),
        this.prisma.payment.count(),
        this.prisma.wallet.aggregate({ _sum: { balance: true } }),
      ]);

    const tripsByStatus = await this.prisma.trip.groupBy({
      by: ['status'],
      _count: { _all: true },
    });

    return {
      users,
      passengers,
      collectors,
      routes,
      vehicles,
      trips,
      payments,
      totalWalletBalance: wallets._sum.balance ?? 0,
      tripsByStatus: tripsByStatus.map((t) => ({
        status: t.status,
        count: t._count._all,
      })),
    };
  }

  async listUsers(role?: UserRole) {
    return this.prisma.user.findMany({
      where: role ? { role } : undefined,
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        status: true,
        createdAt: true,
        lastLoginAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async setUserStatus(userId: string, status: UserStatus) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('Utilizador não encontrado');
    return this.prisma.user.update({
      where: { id: userId },
      data: { status },
      select: { id: true, email: true, status: true },
    });
  }

  async listAllPayments() {
    return this.prisma.payment.findMany({
      include: {
        receipt: true,
        passenger: { include: { user: { select: { name: true, email: true } } } },
        collector: { include: { user: { select: { name: true } } } },
        trip: { include: { route: true, vehicle: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}
