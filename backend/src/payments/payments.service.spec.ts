import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, ForbiddenException, NotFoundException, UnprocessableEntityException } from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';

describe('PaymentsService', () => {
  let service: PaymentsService;
  let prisma: any;
  let notifications: any;

  const dto = { qrToken: 'token', idempotencyKey: 'idem-1' };

  beforeEach(async () => {
    prisma = {
      passenger: { findUnique: jest.fn() },
      payment: { findUnique: jest.fn(), findMany: jest.fn() },
      qrCode: { findUnique: jest.fn(), updateMany: jest.fn() },
      trip: { findFirst: jest.fn() },
      tariff: { findFirst: jest.fn() },
      wallet: { findUnique: jest.fn() },
      $transaction: jest.fn(),
    };
    notifications = { create: jest.fn().mockResolvedValue({}) };
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PaymentsService,
        { provide: PrismaService, useValue: prisma },
        { provide: NotificationsService, useValue: notifications },
      ],
    }).compile();
    service = module.get(PaymentsService);
  });

  it('rejeita se não for passageiro', async () => {
    prisma.passenger.findUnique.mockResolvedValue(null);
    await expect(service.processPayment('u', dto as any)).rejects.toThrow(ForbiddenException);
  });

  it('devolve pagamento existente em idempotência', async () => {
    prisma.passenger.findUnique.mockResolvedValue({ id: 'p1', userId: 'u' });
    prisma.payment.findUnique.mockResolvedValue({ id: 'existing', receipt: { code: 'RCP-OLD' } });
    const result = await service.processPayment('u', dto as any);
    expect(result.message).toContain('idempotência');
    expect(result.payment.id).toBe('existing');
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  it('rejeita QR inválido', async () => {
    prisma.passenger.findUnique.mockResolvedValue({ id: 'p1', userId: 'u' });
    prisma.payment.findUnique.mockResolvedValue(null);
    prisma.qrCode.findUnique.mockResolvedValue(null);
    await expect(service.processPayment('u', dto as any)).rejects.toThrow(BadRequestException);
  });

  it('rejeita QR usado', async () => {
    prisma.passenger.findUnique.mockResolvedValue({ id: 'p1', userId: 'u' });
    prisma.payment.findUnique.mockResolvedValue(null);
    prisma.qrCode.findUnique.mockResolvedValue({
      id: 'q', usedAt: new Date(), revokedAt: null, expiresAt: new Date(Date.now() + 60000), collectorId: 'c1',
    });
    await expect(service.processPayment('u', dto as any)).rejects.toThrow('QR já utilizado');
  });

  it('rejeita QR expirado', async () => {
    prisma.passenger.findUnique.mockResolvedValue({ id: 'p1', userId: 'u' });
    prisma.payment.findUnique.mockResolvedValue(null);
    prisma.qrCode.findUnique.mockResolvedValue({
      id: 'q', usedAt: null, revokedAt: null, expiresAt: new Date(Date.now() - 1000), collectorId: 'c1',
    });
    await expect(service.processPayment('u', dto as any)).rejects.toThrow('QR expirado');
  });

  it('rejeita se não há viagem em curso', async () => {
    prisma.passenger.findUnique.mockResolvedValue({ id: 'p1', userId: 'u' });
    prisma.payment.findUnique.mockResolvedValue(null);
    prisma.qrCode.findUnique.mockResolvedValue({
      id: 'q', usedAt: null, revokedAt: null, expiresAt: new Date(Date.now() + 60000), collectorId: 'c1',
    });
    prisma.trip.findFirst.mockResolvedValue(null);
    await expect(service.processPayment('u', dto as any)).rejects.toThrow('Sem viagem em curso');
  });

  it('rejeita saldo insuficiente', async () => {
    prisma.passenger.findUnique.mockResolvedValue({ id: 'p1', userId: 'u' });
    prisma.payment.findUnique.mockResolvedValue(null);
    prisma.qrCode.findUnique.mockResolvedValue({
      id: 'q', usedAt: null, revokedAt: null, expiresAt: new Date(Date.now() + 60000), collectorId: 'c1',
    });
    prisma.trip.findFirst.mockResolvedValue({ id: 't1', routeId: 'r1', route: { name: 'Benfica–Mutamba' } });
    prisma.tariff.findFirst.mockResolvedValue({ id: 't1', amount: '500', currency: 'AOA' });
    prisma.wallet.findUnique
      .mockResolvedValueOnce({ id: 'wp', passengerId: 'p1', status: 'ACTIVE', balance: { lt: () => true, minus: () => ({ toString: () => '0' }) }, version: 0 })
      .mockResolvedValueOnce({ id: 'wc', collectorId: 'c1', status: 'ACTIVE', balance: '0', version: 0 });
    prisma.$transaction.mockImplementation((cb: any) =>
      cb({
        qrCode: { updateMany: jest.fn().mockResolvedValue({ count: 1 }) },
        wallet: { findUnique: jest.fn().mockResolvedValue({ id: 'wp', version: 0, balance: { lt: () => true, minus: () => ({ toString: () => '0' }) } }) },
      }),
    );
    await expect(service.processPayment('u', dto as any)).rejects.toThrow(UnprocessableEntityException);
  });
});
