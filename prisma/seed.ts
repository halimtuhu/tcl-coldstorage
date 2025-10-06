import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // Create default users with same password
  const hashedPassword = await bcrypt.hash('123456', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@wms.local' },
    update: {},
    create: {
      email: 'admin@wms.local',
      password: hashedPassword,
      role: 'ADMIN',
    },
  });

  const manager = await prisma.user.upsert({
    where: { email: 'manager@wms.local' },
    update: {},
    create: {
      email: 'manager@wms.local',
      password: hashedPassword,
      role: 'MANAGER',
    },
  });

  const viewer = await prisma.user.upsert({
    where: { email: 'viewer@wms.local' },
    update: {},
    create: {
      email: 'viewer@wms.local',
      password: hashedPassword,
      role: 'VIEWER',
    },
  });

  console.log('✅ Users created:', { admin, manager, viewer });

  // Create sample warehouse (optional)
  const warehouse = await prisma.warehouse.upsert({
    where: { id: 'sample-warehouse-1' },
    update: {},
    create: {
      id: 'sample-warehouse-1',
      name: 'Warehouse A',
    },
  });

  console.log('✅ Sample warehouse created:', warehouse);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
