import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { wrapResponse, formatList, Messages } from '../../common';

@Injectable()
export class DepartmentsService {
  private readonly basePath = '/departments';

  constructor(private readonly prisma: PrismaService) {}

  // ----------- READ ALL -----------
  async findAll() {
    const departments = await this.prisma.department.findMany({
      where: { isActive: true },
      orderBy: { id: 'asc' },
    });

    return wrapResponse(formatList(departments, this.basePath), Messages.DEPARTMENTS_RETRIEVED);
  }

  // ----------- SEED DEFAULTS -----------
  async seedDefaults() {
    const defaults = [
      { name: 'جرد', nameEn: 'Inventory', type: 'INVENTORY' as const, affectsStock: 'INCREASE' as const },
      { name: 'مشتريات', nameEn: 'Purchases', type: 'PURCHASE' as const, affectsStock: 'INCREASE' as const },
      { name: 'مبيعات', nameEn: 'Sales', type: 'SALE' as const, affectsStock: 'DECREASE' as const },
      { name: 'مرتجع مشتريات', nameEn: 'Purchase Returns', type: 'PURCHASE_RETURN' as const, affectsStock: 'DECREASE' as const },
      { name: 'مرتجع مبيعات', nameEn: 'Sale Returns', type: 'SALE_RETURN' as const, affectsStock: 'INCREASE' as const },
      { name: 'مصاريف', nameEn: 'Expenses', type: 'EXPENSE' as const, affectsStock: 'NONE' as const },
      { name: 'أمانة', nameEn: 'Trust', type: 'AMANA' as const, affectsStock: 'NONE' as const },
    ];

    for (const dept of defaults) {
      await this.prisma.department.upsert({
        where: { type: dept.type },
        update: {},
        create: dept,
      });
    }

    return wrapResponse(null, Messages.DEPARTMENTS_SEEDED);
  }
}