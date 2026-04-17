import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateItemDto, UpdateItemDto } from './dto';
import { wrapResponse, formatSingle, formatList, paginationParams } from '../../common';
import { BadRequestException } from '@nestjs/common';

@Injectable()
export class ItemsService {
  private readonly basePath = '/items';

  constructor(private prisma: PrismaService) { }

  async findAll(page?: number, limit?: number, search?: string) {
    const { skip, take } = paginationParams(page, limit);

    const where = search
      ? {
        OR: [
          { name: { contains: search, mode: 'insensitive' as const } },
          { nameEn: { contains: search, mode: 'insensitive' as const } },
          { barcode: { contains: search, mode: 'insensitive' as const } },
        ],
      }
      : {};

    const [items, total] = await Promise.all([
      this.prisma.item.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.item.count({ where }),
    ]);

    return wrapResponse(formatList(items, this.basePath, total, page, limit));
  }

  async findOne(id: number) {
    const item = await this.prisma.item.findUnique({
      where: { id },
      include: {
        transactions: {
          take: 10,
          orderBy: { date: 'desc' },
          include: { department: true },
        },
      },
    });

    if (!item) {
      throw new NotFoundException(`المادة رقم ${id} غير موجودة`);
    }

    return wrapResponse(formatSingle(item, this.basePath));
  }

  async create(dto: CreateItemDto) {
    await this.validateNoCycle(0, dto.parentId);
    const item = await this.prisma.item.create({
      data: {
        name: dto.name,
        parentId: dto.parentId,
        type: dto.type || 'MATERIAL',
        minStock: dto.minStock || 0,
      },
    });

    return wrapResponse(formatSingle(item, this.basePath));
  }


  async update(id: number, dto: UpdateItemDto) {
    await this.validateNoCycle(id, dto.parentId);
    await this.findOne(id);

    if (dto.parentId) {
      const isCycle = await this.checkIfCycle(id, dto.parentId);

      if (isCycle) {
        throw new BadRequestException('لا يمكن اختيار عنصر فرعي كأب (Cycle)');
      }
    }

    const item = await this.prisma.item.update({
      where: { id },
      data: dto,
    });

    return wrapResponse(formatSingle(item, this.basePath), 'تم تحديث المادة بنجاح');
  }

  async remove(id: number) {
    await this.findOne(id); // Check existence

    await this.prisma.item.delete({ where: { id } });

    return wrapResponse(null, 'تم حذف المادة بنجاح');
  }

  /**
   * Recalculates the accurate currentStock for a given item by aggregating
   * all its transactions from source of truth.
   * Formula: currentStock = initialStock + SUM(inbound) - SUM(outbound)
   */
  async syncItemStock(itemId: number): Promise<void> {
    const item = await this.prisma.item.findUnique({
      where: { id: itemId },
      select: { initialStock: true },
    });
    if (!item) return;

    const inboundTypes = ['INVENTORY', 'PURCHASE', 'SALE_RETURN'];
    const outboundTypes = ['SALE', 'PURCHASE_RETURN', 'EXPENSE'];

    const [inbound, outbound] = await Promise.all([
      this.prisma.transaction.aggregate({
        where: { itemId, department: { type: { in: inboundTypes as any } } },
        _sum: { quantity: true },
      }),
      this.prisma.transaction.aggregate({
        where: { itemId, department: { type: { in: outboundTypes as any } } },
        _sum: { quantity: true },
      }),
    ]);

    const newStock =
      item.initialStock +
      (inbound._sum.quantity ?? 0) -
      (outbound._sum.quantity ?? 0);

    await this.prisma.item.update({
      where: { id: itemId },
      data: { currentStock: newStock },
    });
  }

  private async checkIfCycle(itemId: number, newParentId: number): Promise<boolean> {
    let currentId = newParentId;

    while (currentId) {
      if (currentId === itemId) return true;

      const parent = await this.prisma.item.findUnique({
        where: { id: currentId },
        select: { parentId: true },
      });

      if (!parent) break;

      currentId = parent.parentId!;
    }

    return false;
  }

  async getInventorySummary() {
    const items = await this.prisma.item.findMany({
      where: { isActive: true },
      select: {
        id: true,
        name: true,
        unit: true,
        currentStock: true,
        minStock: true,
      },
    });

    const summary = items.map((item) => ({
      ...item,
      isLowStock: item.currentStock < item.minStock,
    }));

    const lowStockCount = summary.filter((item) => item.isLowStock).length;

    return wrapResponse({
      items: summary,
      totalItems: items.length,
      lowStockCount,
    });
  }

  /**
   * Get items tree structure
   * Returns hierarchical structure of materials or supplies
   */
  async getItemsTree(type?: 'MATERIAL' | 'SUPPLY') {
    const where: any = { parentId: null };
    if (type) {
      where.type = type;
    }

    const rootItems = await this.prisma.item.findMany({
      where,
      include: {
        children: {
          include: {
            children: true, // Support up to 3 levels
          },
        },
      },
      orderBy: { name: 'asc' },
    });

    return wrapResponse(rootItems);
  }

  /**
   * Get only leaf nodes (items that can be used in transactions)
   */
  async getLeafNodes(type?: 'MATERIAL' | 'SUPPLY') {
    const where: any = {
      children: {
        none: {},
      },
    };
    if (type) {
      where.type = type;
    }

    const leafNodes = await this.prisma.item.findMany({
      where,
      include: {
        parent: {
          include: {
            parent: true,
          },
        },
      },
      orderBy: { name: 'asc' },
    });

    // Format with full path
    const formattedNodes = leafNodes.map((item) => {
      const path = [];
      let current: any = item;

      while (current) {
        path.unshift(current.name);
        current = current.parent;
      }

      return {
        ...item,
        fullPath: path.join(' > '),
        path,
      };
    });

    return wrapResponse(formattedNodes);
  }

  async validateNoCycle(itemId: number, parentId?: number | null) {
  if (!parentId) return;

  if (itemId === parentId) {
    throw new BadRequestException('لا يمكن ربط العنصر بنفسه');
  }

  let current = await this.prisma.item.findUnique({
    where: { id: parentId },
    select: { id: true, parentId: true },
  });

  while (current) {
    if (current.parentId === itemId) {
      throw new BadRequestException('لا يمكن إنشاء حلقة (cycle)');
    }

    if (!current.parentId) break;

    current = await this.prisma.item.findUnique({
      where: { id: current.parentId },
      select: { id: true, parentId: true },
    });
  }
}
}
