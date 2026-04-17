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
      // Default: limited to active leaf items to prevent overloading if DB is huge
      // But for this use case, we assume we want full visibility if no filter
      const leaves = await this.prisma.item.findMany({
        where: { isLeaf: true, isActive: true },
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
      },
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

  // Optimized Helper to get leaf IDs
  private async findAllLeafIdsFormatted(rootId: number): Promise<number[]> {
    // 1. Fetch all items relevant to hierarchy (lightweight)
    const allItems = await this.prisma.item.findMany({
      select: { id: true, parentId: true, isLeaf: true },
    });

    // 2. Build Tree / Traverse in memory
    const leaves: number[] = [];
    const queue = [rootId];
    
    // Check if root itself is leaf
    const rootItem = allItems.find(i => i.id === rootId);
    if(rootItem && rootItem.isLeaf) return [rootId];

    while (queue.length > 0) {
      const currentId = queue.shift();
      // Find children
      const children = allItems.filter((i) => i.parentId === currentId);
      
      for (const child of children) {
        if (child.isLeaf) {
          leaves.push(child.id);
        } else {
          queue.push(child.id);
        }
      }
    }

    return leaves;
  }
}
