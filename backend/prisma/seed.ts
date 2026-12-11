import { PrismaClient, UserRole } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 A fazer seed...');

  // 1. Admin
  const adminHash = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@candonga.ao' },
    update: {},
    create: {
      name: 'Administrador',
      email: 'admin@candonga.ao',
      passwordHash: adminHash,
      role: UserRole.ADMIN,
    },
  });

  // 2. Cobrador
  const collHash = await bcrypt.hash('cobrador123', 10);
  const collUser = await prisma.user.upsert({
    where: { email: 'cobrador@candonga.ao' },
    update: {},
    create: {
      name: 'Cobrador Benfica',
      email: 'cobrador@candonga.ao',
      passwordHash: collHash,
      role: UserRole.COLLECTOR,
    },
  });
  const collector = await prisma.collector.upsert({
    where: { userId: collUser.id },
    update: {},
    create: {
      userId: collUser.id,
      employeeCode: 'COL-001',
    },
  });

  // 3. Rota Benfica–Mutamba (com coordenadas)
  let route = await prisma.route.findFirst({ where: { name: 'Benfica–Mutamba' } });
  const coords = {
    originLat: -8.9681,
    originLng: 13.1644,
    destinationLat: -8.8147,
    destinationLng: 13.2303,
  };
  if (!route) {
    route = await prisma.route.create({
      data: {
        name: 'Benfica–Mutamba',
        origin: 'Benfica',
        destination: 'Mutamba',
        status: 'ACTIVE',
        ...coords,
      },
    });
  } else {
    route = await prisma.route.update({
      where: { id: route.id },
      data: coords,
    });
  }

  // 4. Tarifa 500 Kz
  const existingTariff = await prisma.tariff.findFirst({
    where: { routeId: route.id, status: 'ACTIVE' },
  });
  if (!existingTariff) {
    await prisma.tariff.create({
      data: {
        routeId: route.id,
        amount: 500,
        currency: 'AOA',
        validFrom: new Date(),
        status: 'ACTIVE',
      },
    });
  }

  // 5. Veículo
  let vehicle = await prisma.vehicle.findUnique({
    where: { plate: 'LD-01-AA' },
  });
  if (!vehicle) {
    vehicle = await prisma.vehicle.create({
      data: { plate: 'LD-01-AA', model: 'Toyota Hiace', capacity: 15 },
    });
  }

  // 6. Viagem em curso (IN_PROGRESS)
  let trip = await prisma.trip.findFirst({
    where: { collectorId: collector.id, status: 'IN_PROGRESS' },
  });
  if (!trip) {
    trip = await prisma.trip.create({
      data: {
        routeId: route.id,
        vehicleId: vehicle.id,
        collectorId: collector.id,
        status: 'IN_PROGRESS',
        startedAt: new Date(),
      },
    });
  }

  console.log('✅ Seed concluído:');
  console.log(`   Admin:     admin@candonga.ao / admin123`);
  console.log(`   Cobrador:  cobrador@candonga.ao / cobrador123`);
  console.log(`   Rota:      ${route.name} (id=${route.id})`);
  console.log(`   Tarifa:    500 AOA`);
  console.log(`   Veículo:   ${vehicle.plate}`);
  console.log(`   Viagem:    ${trip.id} (IN_PROGRESS)`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

