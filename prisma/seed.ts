import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';
import bcrypt from 'bcrypt';

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function seedAdmin() {
  console.log('🌱 Seeding admin user...');

  const email = 'admin@gmail.com';
  const existing = await prisma.user.findUnique({ where: { email } });

  if (existing) {
    console.log('✅ Admin user already exists, skipping.');
    return;
  }

  const password = await bcrypt.hash('123456789', 10);
  await prisma.user.create({
    data: { email, password, name: 'مدير النظام', role: 'ADMIN' },
  });

  console.log('✅ Admin user created: admin@gmail.com');
}

seedAdmin()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
