import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { UserRole, UserStatus } from '@prisma/client';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService, private audit: AuditService) {}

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

  async areaReport(range: 'today' | 'week' | 'month' | 'year' = 'month') {
    const now = new Date();
    let since: Date;
    let granularity: 'hour' | 'day' | 'month';
    const buckets: { key: string; label: string }[] = [];

    if (range === 'today') {
      granularity = 'hour';
      since = new Date(now);
      since.setHours(0, 0, 0, 0);
      for (let h = 0; h < 24; h++) {
        buckets.push({ key: String(h).padStart(2, '0'), label: `${String(h).padStart(2, '0')}h` });
      }
    } else if (range === 'week') {
      granularity = 'day';
      since = new Date(now);
      since.setDate(since.getDate() - 6);
      since.setHours(0, 0, 0, 0);
      for (let i = 0; i < 7; i++) {
        const d = new Date(since);
        d.setDate(d.getDate() + i);
        buckets.push({ key: d.toISOString().slice(0, 10), label: d.toLocaleDateString('pt-PT', { weekday: 'short', day: '2-digit' }) });
      }
    } else if (range === 'month') {
      granularity = 'day';
      since = new Date(now);
      since.setDate(since.getDate() - 29);
      since.setHours(0, 0, 0, 0);
      for (let i = 0; i < 30; i++) {
        const d = new Date(since);
        d.setDate(d.getDate() + i);
        buckets.push({ key: d.toISOString().slice(0, 10), label: d.toISOString().slice(5, 10) });
      }
    } else {
      granularity = 'month';
      since = new Date(now.getFullYear(), now.getMonth() - 11, 1);
      for (let i = 0; i < 12; i++) {
        const d = new Date(since.getFullYear(), since.getMonth() + i, 1);
        buckets.push({ key: d.toISOString().slice(0, 7), label: d.toLocaleDateString('pt-PT', { month: 'short', year: '2-digit' }) });
      }
    }

    const [payments, topups] = await Promise.all([
      this.prisma.payment.findMany({
        where: { status: 'CONFIRMED', createdAt: { gte: since } },
        select: { amount: true, createdAt: true },
      }),
      this.prisma.financialTransaction.findMany({
        where: { type: 'TOPUP', status: 'COMPLETED', createdAt: { gte: since } },
        select: { amount: true, createdAt: true },
      }),
    ]);

    const getKey = (d: Date) => {
      if (granularity === 'hour') return String(d.getHours()).padStart(2, '0');
      if (granularity === 'month') return d.toISOString().slice(0, 7);
      return d.toISOString().slice(0, 10);
    };

    const dataMap = new Map<string, { revenue: number; topups: number; count: number }>();
    for (const b of buckets) dataMap.set(b.key, { revenue: 0, topups: 0, count: 0 });

    for (const p of payments) {
      const cur = dataMap.get(getKey(p.createdAt));
      if (cur) { cur.revenue += Number(p.amount); cur.count += 1; }
    }
    for (const t of topups) {
      const cur = dataMap.get(getKey(t.createdAt));
      if (cur) cur.topups += Number(t.amount);
    }

    return buckets.map((b) => ({ date: b.key, label: b.label, ...(dataMap.get(b.key) ?? { revenue: 0, topups: 0, count: 0 }) }));
  }

  async heatmapReport() {
    const payments = await this.prisma.payment.findMany({
      where: { status: 'CONFIRMED' },
      select: { amount: true, createdAt: true },
    });

    const map = new Map<string, { count: number; revenue: number }>();
    for (let d = 0; d < 7; d++) {
      for (let h = 0; h < 24; h++) map.set(`${d}-${h}`, { count: 0, revenue: 0 });
    }

    for (const p of payments) {
      const d = p.createdAt.getDay();
      const h = p.createdAt.getHours();
      const cur = map.get(`${d}-${h}`);
      if (cur) { cur.count += 1; cur.revenue += Number(p.amount); }
    }

    const grid: { dayOfWeek: number; hour: number; count: number; revenue: number }[] = [];
    for (let d = 0; d < 7; d++) {
      for (let h = 0; h < 24; h++) {
        const v = map.get(`${d}-${h}`)!;
        grid.push({ dayOfWeek: d, hour: h, count: v.count, revenue: v.revenue });
      }
    }
    return grid;
  }

  async topCollectors(limit = 5) {
    const payments = await this.prisma.payment.findMany({
      where: { status: 'CONFIRMED' },
      include: { collector: { include: { user: { select: { name: true } } } } },
    });
    const map = new Map<string, { name: string; revenue: number; count: number }>();
    for (const p of payments) {
      const name = p.collector.user.name;
      const cur = map.get(p.collectorId) ?? { name, revenue: 0, count: 0 };
      cur.revenue += Number(p.amount);
      cur.count += 1;
      map.set(p.collectorId, cur);
    }
    return Array.from(map.values()).sort((a, b) => b.revenue - a.revenue).slice(0, limit);
  }

  async operationalReport() {
    const [users, passengers, collectors, routes, vehicles, trips, payments, wallets] = await Promise.all([
      this.prisma.user.count(), this.prisma.passenger.count(), this.prisma.collector.count(),
      this.prisma.route.count(), this.prisma.vehicle.count(), this.prisma.trip.count(),
      this.prisma.payment.count(), this.prisma.wallet.aggregate({ _sum: { balance: true } }),
    ]);
    const tripsByStatus = await this.prisma.trip.groupBy({ by: ['status'], _count: { _all: true } });
    return {
      users, passengers, collectors, routes, vehicles, trips, payments,
      totalWalletBalance: wallets._sum.balance ?? 0,
      tripsByStatus: tripsByStatus.map((t) => ({ status: t.status, count: t._count._all })),
    };
  }

  async listUsers(role?: UserRole) {
    return this.prisma.user.findMany({
      where: role ? { role } : undefined,
      select: { id: true, name: true, email: true, phone: true, role: true, status: true, createdAt: true, lastLoginAt: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async setUserStatus(userId: string, status: UserStatus, actorUserId?: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('Utilizador não encontrado');
    const updated = await this.prisma.user.update({
      where: { id: userId },
      data: { status },
      select: { id: true, email: true, status: true },
    });
    await this.audit.log({
      actorUserId: actorUserId ?? null,
      action: status === 'ACTIVE' ? 'USER_ACTIVATED' : 'USER_SUSPENDED',
      entity: 'User',
      entityId: userId,
      metadata: { email: user.email, newStatus: status },
    });
    return updated;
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
