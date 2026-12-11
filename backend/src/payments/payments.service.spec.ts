import { Test } from '@nestjs/testing';
import { BadRequestException, ForbiddenException, NotFoundException, UnprocessableEntityException } from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';

const mockPrisma = () => ({
  collector: { findUnique: jest.fn() },
  trip: { findUnique: jest.fn() },
  payment: { findUnique: jest.fn(), findMany: jest.fn() },
  qrCode: { findUnique: jest.fn(), updateMany: jest.fn() },
  tariff: { findFirst: jest.fn() },
  wallet: { findUnique: jest.fn() },
  $transaction: jest.fn(),
});

const mockNotifications = () => ({ create: jest.fn().mockResolvedValue({}) });

describe('PaymentsService', () => {
  let service: PaymentsService;
  let prisma: ReturnType<typeof mockPrisma>;
  let notifications: ReturnType<typeof mockNotifications>;

  beforeEach(async () => {
    prisma = mockPrisma();
    notifications = mockNotifications();
    const moduleRef = await Test.createTestingModule({
      providers: [
        PaymentsService,
        { provide: PrismaService, useValue: prisma },
        { provide: NotificationsService, useValue: notifications },
      ],
    }).compile();
    service = moduleRef.get(PaymentsService);
  });

  const baseDto = { qrToken: 'token', tripId: 'trip-1', idempotencyKey: 'idem-1' };

  const setupValidScenario = (opts: { balance?: string; tariffAmount?: string } = {}) => {
    const balance = opts.balance ?? '1000';
    const tariffAmount = opts.tariffAmount ?? '300';

    prisma.collector.findUnique.mockResolvedValue({ id: 'collector-1', userId: 'user-coll' });
    prisma.trip.findUnique.mockResolvedValue({
      id: 'trip-1', routeId: 'route-1', collectorId: 'collector-1',
      status: 'IN_PROGRESS', route: { name: 'Benfica–Mutamba' },
    });
    prisma.payment.findUnique.mockResolvedValue(null);
    prisma.qrCode.findUnique.mockResolvedValue({
      id: 'qr-1', passengerId: 'pass-1', tokenHash: 'h', usedAt: null, revokedAt: null,
      expiresAt: new Date(Date.now() + 60_000),
      passenger: { userId: 'user-pass' },
    });
    prisma.tariff.findFirst.mockResolvedValue({
      id: 'tariff-1', amount: tariffAmount, currency: 'AOA',
    });
    prisma.wallet.findUnique.mockResolvedValue({
      id: 'wallet-1', passengerId: 'pass-1', status: 'ACTIVE',
      balance: { lt: (v: any) => parseFloat(balance) < parseFloat(v), minus: (v: any) => ({ toString: () => String(parseFloat(balance) - parseFloat(v)) }) },
      version: 0,
    });

    const txPrisma = {
      qrCode: { updateMany: jest.fn().mockResolvedValue({ count: 1 }) },
      wallet: {
        findUnique: jest.fn().mockResolvedValue({
          id: 'wallet-1', version: 0,
          balance: {
            lt: (v: any) => parseFloat(balance) < parseFloat(v),
            minus: (v: any) => ({
              toString: () => String(parseFloat(balance) - parseFloat(v)),
            }),
          },
        }),
        updateMany: jest.fn().mockResolvedValue({ count: 1 }),
      },
      financialTransaction: { create: jest.fn().mockResolvedValue({ id: 'tx-1' }) },
      ledgerEntry: { create: jest.fn().mockResolvedValue({ id: 'le-1' }) },
      payment: { create: jest.fn().mockResolvedValue({
        id: 'pay-1', amount: tariffAmount, currency: 'AOA', confirmedAt: new Date(),
      }) },
      receipt: { create: jest.fn().mockResolvedValue({ id: 'rec-1', code: 'RCP-TEST' }) },
    };

    prisma.$transaction.mockImplementation((cb: any) => cb(txPrisma));
    prisma.wallet.findUnique
      .mockResolvedValueOnce({
        id: 'wallet-1', passengerId: 'pass-1', status: 'ACTIVE',
        balance: { lt: () => false, minus: () => ({ toString: () => '700' }) }, version: 0,
      })
      .mockResolvedValue({ id: 'wallet-1', balance: '700', version: 1 });

    return txPrisma;
  };

  // ---------- TESTES ----------

  it('processa pagamento com sucesso e cria receipt', async () => {
    setupValidScenario();
    const result = await service.processPayment('user-coll', baseDto as any);
    expect(result.message).toBe('Pagamento confirmado');
    expect(result.receipt.code).toBe('RCP-TEST');
    expect(notifications.create).toHaveBeenCalledWith(
      'user-pass', 'PAYMENT_CONFIRMED', expect.any(String), expect.stringContaining('Benfica–Mutamba'),
    );
  });

  it('rejeita se não for cobrador', async () => {
    prisma.collector.findUnique.mockResolvedValue(null);
    await expect(service.processPayment('user-x', baseDto as any))
      .rejects.toThrow(ForbiddenException);
  });

  it('rejeita se viagem não existir', async () => {
    prisma.collector.findUnique.mockResolvedValue({ id: 'c1', userId: 'u' });
    prisma.trip.findUnique.mockResolvedValue(null);
    await expect(service.processPayment('u', baseDto as any))
      .rejects.toThrow(NotFoundException);
  });

  it('rejeita se viagem não pertence ao cobrador', async () => {
    prisma.collector.findUnique.mockResolvedValue({ id: 'c1', userId: 'u' });
    prisma.trip.findUnique.mockResolvedValue({ id: 't', collectorId: 'c2', status: 'IN_PROGRESS' });
    await expect(service.processPayment('u', baseDto as any))
      .rejects.toThrow(ForbiddenException);
  });

  it('rejeita se viagem não está IN_PROGRESS', async () => {
    prisma.collector.findUnique.mockResolvedValue({ id: 'c1', userId: 'u' });
    prisma.trip.findUnique.mockResolvedValue({ id: 't', collectorId: 'c1', status: 'COMPLETED' });
    await expect(service.processPayment('u', baseDto as any))
      .rejects.toThrow(BadRequestException);
  });

  it('devolve resultado em cache se idempotencyKey já existe', async () => {
    prisma.collector.findUnique.mockResolvedValue({ id: 'c1', userId: 'u' });
    prisma.trip.findUnique.mockResolvedValue({ id: 't', collectorId: 'c1', status: 'IN_PROGRESS', route: {} });
    prisma.payment.findUnique.mockResolvedValue({ id: 'existing', receipt: { code: 'RCP-OLD' } });

    const result = await service.processPayment('u', baseDto as any);
    expect(result.message).toContain('idempotência');
    expect(result.payment.id).toBe('existing');
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  it('rejeita QR já utilizado', async () => {
    prisma.collector.findUnique.mockResolvedValue({ id: 'c1', userId: 'u' });
    prisma.trip.findUnique.mockResolvedValue({ id: 't', collectorId: 'c1', status: 'IN_PROGRESS', route: {} });
    prisma.payment.findUnique.mockResolvedValue(null);
    prisma.qrCode.findUnique.mockResolvedValue({ id: 'q', usedAt: new Date(), revokedAt: null, expiresAt: new Date(Date.now() + 60000), passenger: {} });
    await expect(service.processPayment('u', baseDto as any))
      .rejects.toThrow('QR já utilizado');
  });

  it('rejeita QR expirado', async () => {
    prisma.collector.findUnique.mockResolvedValue({ id: 'c1', userId: 'u' });
    prisma.trip.findUnique.mockResolvedValue({ id: 't', collectorId: 'c1', status: 'IN_PROGRESS', route: {} });
    prisma.payment.findUnique.mockResolvedValue(null);
    prisma.qrCode.findUnique.mockResolvedValue({ id: 'q', usedAt: null, revokedAt: null, expiresAt: new Date(Date.now() - 1000), passenger: {} });
    await expect(service.processPayment('u', baseDto as any))
      .rejects.toThrow('QR expirado');
  });

  it('rejeita saldo insuficiente', async () => {
    prisma.collector.findUnique.mockResolvedValue({ id: 'c1', userId: 'u' });
    prisma.trip.findUnique.mockResolvedValue({ id: 't', collectorId: 'c1', status: 'IN_PROGRESS', route: { name: 'X' } });
    prisma.payment.findUnique.mockResolvedValue(null);
    prisma.qrCode.findUnique.mockResolvedValue({
      id: 'q', usedAt: null, revokedAt: null, expiresAt: new Date(Date.now() + 60000),
      passengerId: 'p', passenger: { userId: 'pu' },
    });
    prisma.tariff.findFirst.mockResolvedValue({ id: 't1', amount: '500', currency: 'AOA' });
    prisma.wallet.findUnique.mockResolvedValue({ id: 'w', status: 'ACTIVE', passengerId: 'p' });
    prisma.$transaction.mockImplementation((cb: any) => cb({
      qrCode: { updateMany: jest.fn().mockResolvedValue({ count: 1 }) },
      wallet: { findUnique: jest.fn().mockResolvedValue({
        id: 'w', version: 0, balance: { lt: () => true, minus: () => ({ toString: () => '0' }) },
      }) },
    }));

    await expect(service.processPayment('u', baseDto as any))
      .rejects.toThrow(UnprocessableEntityException);
  });

  it('rejeita se não há tarifa activa', async () => {
    prisma.collector.findUnique.mockResolvedValue({ id: 'c1', userId: 'u' });
    prisma.trip.findUnique.mockResolvedValue({ id: 't', collectorId: 'c1', status: 'IN_PROGRESS', route: {} });
    prisma.payment.findUnique.mockResolvedValue(null);
    prisma.qrCode.findUnique.mockResolvedValue({
      id: 'q', usedAt: null, revokedAt: null, expiresAt: new Date(Date.now() + 60000), passenger: {},
    });
    prisma.tariff.findFirst.mockResolvedValue(null);
    await expect(service.processPayment('u', baseDto as any))
      .rejects.toThrow('Sem tarifa activa');
  });
});
