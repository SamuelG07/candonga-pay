import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AuditService {
  private logger = new Logger(AuditService.name);
  constructor(private prisma: PrismaService) {}

  async log(opts: {
    actorUserId?: string | null;
    action: string;
    entity: string;
    entityId?: string | null;
    metadata?: Record<string, any>;
    ipAddress?: string | null;
  }) {
    try {
      return await this.prisma.auditLog.create({
        data: {
          actorUserId: opts.actorUserId ?? null,
          action: opts.action,
          entity: opts.entity,
          entityId: opts.entityId ?? null,
          metadata: opts.metadata ?? {},
          ipAddress: opts.ipAddress ?? null,
        },
      });
    } catch (err) {
      this.logger.error(`Falha audit: ${err}`);
      return null;
    }
  }

  async list(params: { action?: string; entity?: string; from?: string; to?: string; limit?: number }) {
    const where: any = {};
    if (params.action) where.action = params.action;
    if (params.entity) where.entity = params.entity;
    if (params.from || params.to) {
      where.createdAt = {};
      if (params.from) where.createdAt.gte = new Date(params.from);
      if (params.to) where.createdAt.lte = new Date(params.to + 'T23:59:59');
    }
    return this.prisma.auditLog.findMany({
      where,
      include: { actor: { select: { id: true, name: true, email: true, role: true } } },
      orderBy: { createdAt: 'desc' },
      take: Math.min(params.limit ?? 200, 500),
    });
  }

  async stats() {
    const [total, byAction] = await Promise.all([
      this.prisma.auditLog.count(),
      this.prisma.auditLog.groupBy({ by: ['action'], _count: { _all: true } }),
    ]);
    return { total, byAction: byAction.map((a) => ({ action: a.action, count: a._count._all })) };
  }
}
