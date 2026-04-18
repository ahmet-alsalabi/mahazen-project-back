import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

const defaults = [
  { name: 'جرد',              nameEn: 'Inventory',        type: 'INVENTORY'       as const, affectsStock: 'INCREASE' as const },
  { name: 'مشتريات',          nameEn: 'Purchases',        type: 'PURCHASE'        as const, affectsStock: 'INCREASE' as const },
  { name: 'مبيعات',           nameEn: 'Sales',            type: 'SALE'            as const, affectsStock: 'DECREASE' as const },
  { name: 'مرتجع مشتريات',   nameEn: 'Purchase Returns', type: 'PURCHASE_RETURN' as const, affectsStock: 'DECREASE' as const },
  { name: 'مرتجع مبيعات',    nameEn: 'Sale Returns',     type: 'SALE_RETURN'     as const, affectsStock: 'INCREASE' as const },
  { name: 'مصاريف',           nameEn: 'Expenses',         type: 'EXPENSE'         as const, affectsStock: 'NONE'     as const },
];

async function seedDepartments() {
  console.log('🌱 Seeding departments...');

  for (const dept of defaults) {
    await prisma.department.upsert({
      where: { type: dept.type },
      update: {},
      create: dept,
    });
  }

  const all = await prisma.department.findMany({ orderBy: { id: 'asc' } });
  console.log(`✅ Departments seeded: ${all.map(d => d.name).join(', ')}`);
}

seedDepartments()
  .catch((e) => {
    console.error('❌ Error seeding departments:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
