import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { InventoryReportDto } from './dto/inventory-report.dto';
import { DepartmentType } from '@prisma/client';

@Injectable()
export class ReportsService {
  constructor(private prisma: PrismaService) {}

  async getInventoryReport(dto: InventoryReportDto) {
    // 1. Resolve Items
    let targetItemIds: number[] = [];

    if (dto.rootItemId) {
      targetItemIds = await this.findAllLeafIdsFormatted(dto.rootItemId);
    } else {
      const leaves = await this.prisma.item.findMany({
        where: { children: { none: {} }, isActive: true },
        select: { id: true },
      });
      targetItemIds = leaves.map((i) => i.id);
    }

    if (targetItemIds.length === 0) return [];

    // 2. Fetch Item Details (to ensure we show rows even with no transactions)
    const items = await this.prisma.item.findMany({
      where: { id: { in: targetItemIds } },
      select: {
        id: true,
        name: true,
        type: true,
        unit: true,
        parentId: true,
        parent: { select: { id: true, name: true } },
      },
      orderBy: [{ parentId: 'asc' }, { name: 'asc' }],
    });

    // 3. Build Where Clause
    const where: any = {
      itemId: { in: targetItemIds },
    };

    if (dto.startDate) {
      where.date = { ...where.date, gte: new Date(dto.startDate) };
    }
    if (dto.endDate) {
      // Set to end of day? Or literally provided time? 
      // Usually users provide 'YYYY-MM-DD'. We should likely ensure we cover the full day.
      // But standard ISO string processing relies on input. I'll stick to raw comparison.
      where.date = { ...where.date, lte: new Date(dto.endDate) };
    }
    
    // Combined Department Filter
    // If specific department selected, only that department's transactions are summed.
    if (dto.departmentId) {
      where.departmentId = dto.departmentId;
    }

    // Person Filter
    if (dto.personId) {
      where.customerId = dto.personId;
    }

    // 4. Fetch Transactions
    const transactions = await this.prisma.transaction.findMany({
      where,
      select: {
        itemId: true,
        quantity: true,
        department: {
          select: {
            type: true,
          },
        },
      },
    });

    // 5. Aggregate
    const reportMap = new Map<number, any>();

    // Initialize all items
    items.forEach((item) => {
      reportMap.set(item.id, {
        id: item.id,
        name: item.name,
        type: item.type,
        unit: item.unit,
        parentId: item.parentId ?? null,
        parentName: (item as any).parent?.name ?? null,
        inventoryCount: 0,
        purchases: 0,
        purchaseReturns: 0,
        sales: 0,
        salesReturns: 0,
        finalBalance: 0,
      });
    });

    // Process transactions
    transactions.forEach((tx) => {
      if (!tx.itemId) return;
      const row = reportMap.get(tx.itemId);
      if (!row) return;

      const qty = tx.quantity;
      const type = tx.department.type;

      // Clean Code: Separation by Type
      switch (type) {
        case DepartmentType.INVENTORY:
          row.inventoryCount += qty;
          break;
        case DepartmentType.PURCHASE:
          row.purchases += qty;
          break;
        case DepartmentType.PURCHASE_RETURN:
          row.purchaseReturns += qty;
          break;
        case DepartmentType.SALE:
          row.sales += qty;
          break;
        case DepartmentType.SALE_RETURN:
          row.salesReturns += qty;
          break;
      }
    });

    // 6. Calculate Final Balance using the Unified Formula
    const result = Array.from(reportMap.values()).map((row) => {
      // Formula: Inventory + ((P - PR) - (S - SR))
      row.finalBalance =
        row.inventoryCount +
        (row.purchases - row.purchaseReturns) -
        (row.sales - row.salesReturns);
      return row;
    });

    return result;
  }

  async getAmanaRecords(startDate?: string, endDate?: string, personId?: number) {
    const where: any = {
      department: { type: DepartmentType.AMANA },
    };

    if (startDate) where.date = { ...where.date, gte: new Date(startDate) };
    if (endDate) where.date = { ...where.date, lte: new Date(endDate) };
    if (personId) where.customerId = personId;

    const records = await this.prisma.transaction.findMany({
      where,
      orderBy: { date: 'desc' },
      select: {
        id: true,
        date: true,
        quantity: true,
        notes: true,
        customer: { select: { name: true } },
        item: {
          select: {
            name: true,
            parent: { select: { name: true } },
          },
        },
      },
    });

    return records.map((r) => ({
      id: r.id,
      date: r.date.toISOString(),
      customerName: r.customer?.name ?? null,
      itemName: r.item?.name ?? null,
      itemParentName: (r.item as any)?.parent?.name ?? null,
      quantity: r.quantity,
      notes: r.notes ?? null,
    }));
  }

  // Optimized Helper to get leaf IDs
  private async findAllLeafIdsFormatted(rootId: number): Promise<number[]> {
    const allItems = await this.prisma.item.findMany({
      select: { id: true, parentId: true },
    });

    const childrenMap = new Map<number, number[]>();
    for (const item of allItems) {
      if (item.parentId != null) {
        if (!childrenMap.has(item.parentId)) childrenMap.set(item.parentId, []);
        childrenMap.get(item.parentId)!.push(item.id);
      }
    }

    const leaves: number[] = [];
    const queue = [rootId];

    while (queue.length > 0) {
      const currentId = queue.shift()!;
      const children = childrenMap.get(currentId) ?? [];
      if (children.length === 0) {
        leaves.push(currentId);
      } else {
        queue.push(...children);
      }
    }

    return leaves;
  }
}
