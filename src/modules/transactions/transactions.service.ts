import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { wrapResponse, formatSingle, formatList, paginationParams, Messages } from '../../common';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { UpdateTransactionDto } from './dto/update-transaction.dto';
import { ItemsService } from '../items/items.service';

@Injectable()
export class TransactionsService {
  private readonly basePath = '/transactions';

  constructor(
    private readonly prisma: PrismaService,
    private readonly itemsService: ItemsService,
  ) { }

  // ----------- GET ALL -----------
  async findAll(
    page?: number,
    limit?: number,
    departmentId?: number,
    customerId?: number,
    itemId?: number,
    startDate?: string,
    endDate?: string,
  ) {
    const { skip, take } = paginationParams(page, limit);
    const where = this.buildWhereClause(departmentId, customerId, itemId, startDate, endDate);

    const [transactions, total] = await Promise.all([
      this.prisma.transaction.findMany({
        where,
        skip,
        take,
        orderBy: { date: 'desc' },
        include: {
          department: true,
          customer: true,
          item: { include: { parent: true } },
          user: { select: { id: true, name: true } },
        },
      }),
      this.prisma.transaction.count({ where }),
    ]);

    return wrapResponse(formatList(transactions, this.basePath, total, page, limit), Messages.TRANSACTIONS_RETRIEVED);
  }

  // ----------- GET ONE -----------
  async findOne(id: number) {
    const transaction = await this.prisma.transaction.findUnique({
      where: { id },
      include: {
        department: true,
        customer: true,
        item: true,
        user: { select: { id: true, name: true } },
      },
    });

    if (!transaction) {
      throw new NotFoundException(Messages.TRANSACTION_NOT_FOUND);
    }

    return wrapResponse(formatSingle(transaction, this.basePath), Messages.TRANSACTION_RETRIEVED);
  }

  // ----------- CREATE -----------
  async createWithDefaultUser(dto: CreateTransactionDto) {
    let user = await this.prisma.user.findFirst();
    if (!user) {
      user = await this.prisma.user.create({
        data: {
          email: 'admin@mahazen.com',
          password: 'password',
          name: 'المسؤول',
          role: 'ADMIN',
        },
      });
    }
    return this.create(dto, user.id);
  }

  async create(dto: CreateTransactionDto, userId: number) {
    const totalAmount = dto.quantity * dto.unitPrice;

    const createdTransaction = await this.prisma.$transaction(async (tx) => {
      return tx.transaction.create({
        data: {
          ...dto,
          date: dto.date ? new Date(dto.date) : new Date(),
          totalAmount,
          payment: dto.payment ?? 0,
          userId,
        },
        include: { department: true, customer: true, item: true },
      });
    });

    const isAmana = createdTransaction.department.type === 'AMANA';

    if (!isAmana) {
      if (dto.itemId) await this.itemsService.syncItemStock(dto.itemId);
      if (dto.customerId) await this.refreshCustomerBalance(dto.customerId);
    }

    return wrapResponse(formatSingle(createdTransaction, this.basePath), Messages.TRANSACTION_CREATED);
  }

  // ----------- UPDATE -----------
  async update(id: number, dto: UpdateTransactionDto) {
    const existing = await this.prisma.transaction.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException(Messages.TRANSACTION_NOT_FOUND);

    const quantity = dto.quantity ?? Number(existing.quantity);
    const unitPrice = dto.unitPrice ?? Number(existing.unitPrice);
    const totalAmount = quantity * unitPrice;

    const updated = await this.prisma.transaction.update({
      where: { id },
      data: {
        ...dto,
        date: dto.date ? new Date(dto.date) : undefined,
        totalAmount,
      },
      include: { department: true, customer: true, item: true },
    });

    const dept = await this.validateDepartment(updated.departmentId);
    const isAmana = dept.type === 'AMANA';

    if (!isAmana) {
      const affectedItems = new Set<number>();
      if (existing.itemId) affectedItems.add(existing.itemId);
      if (dto.itemId && dto.itemId !== existing.itemId) affectedItems.add(dto.itemId);
      await Promise.all(
        Array.from(affectedItems).map((itemId) =>
          this.itemsService.syncItemStock(itemId),
        ),
      );

      if (existing.customerId) await this.refreshCustomerBalance(existing.customerId);
      if (dto.customerId && dto.customerId !== existing.customerId) {
        await this.refreshCustomerBalance(dto.customerId);
      }
    }

    return wrapResponse(formatSingle(updated, this.basePath), Messages.TRANSACTION_UPDATED);
  }

  // ----------- DELETE -----------
  async remove(id: number) {
    const transaction = await this.prisma.transaction.findUnique({ where: { id } });
    if (!transaction) throw new NotFoundException(Messages.TRANSACTION_NOT_FOUND);

    const dept = await this.validateDepartment(transaction.departmentId);
    await this.prisma.transaction.delete({ where: { id } });

    if (dept.type !== 'AMANA') {
      if (transaction.itemId) await this.itemsService.syncItemStock(transaction.itemId);
      if (transaction.customerId) await this.refreshCustomerBalance(transaction.customerId);
    }

    return wrapResponse(null, Messages.TRANSACTION_DELETED);
  }

  // ----------- FINANCIAL SUMMARY -----------
  async getFinancialSummary(startDate?: string, endDate?: string) {
    const where = this.buildWhereClause(undefined, undefined, undefined, startDate, endDate);
    const transactions = await this.prisma.transaction.findMany({
      where,
      include: { department: true },
    });

    const summary = this.calculateFinancialMetrics(transactions);
    return wrapResponse(summary);
  }

  // ================= HELPERS (Private) =================

  private buildWhereClause(deptId?: number, custId?: number, itemId?: number, start?: string, end?: string) {
    const where: any = {};
    if (deptId) where.departmentId = deptId;
    if (custId) where.customerId = custId;
    if (itemId) where.itemId = itemId;
    if (start || end) {
      where.date = {};
      if (start) where.date.gte = new Date(start);
      if (end) where.date.lte = new Date(end);
    }
    return where;
  }

  private async validateDepartment(id: number) {
    const dept = await this.prisma.department.findUnique({ where: { id } });
    if (!dept) throw new BadRequestException('القسم غير موجود');
    return dept;
  }

  private async refreshCustomerBalance(customerId: number) {
    const customer = await this.prisma.customer.findUnique({
      where: { id: customerId },
      include: { transactions: { include: { department: true } } },
    });
    if (!customer) return;

    let balance = 0;
    for (const trans of customer.transactions) {
      const amount = Number(trans.totalAmount);
      const payment = Number(trans.payment);

      if (customer.type === 'SUPPLIER') {
        if (trans.department.type === 'PURCHASE') balance += amount - payment;
        else if (trans.department.type === 'PURCHASE_RETURN') balance -= amount;
      } else {
        if (trans.department.type === 'SALE') balance += amount - payment;
        else if (trans.department.type === 'SALE_RETURN') balance -= amount;
      }
    }

    await this.prisma.customer.update({ where: { id: customerId }, data: { balance } });
  }

  private calculateFinancialMetrics(transactions: any[]) {
    const stats = {
      purchases: 0,
      purchaseReturns: 0,
      sales: 0,
      saleReturns: 0,
      expenses: 0,
      totalPayments: 0,
    };

    transactions.forEach((t) => {
      const amount = Number(t.totalAmount);
      stats.totalPayments += Number(t.payment);

      if (t.department.type === 'PURCHASE') stats.purchases += amount;
      else if (t.department.type === 'PURCHASE_RETURN') stats.purchaseReturns += amount;
      else if (t.department.type === 'SALE') stats.sales += amount;
      else if (t.department.type === 'SALE_RETURN') stats.saleReturns += amount;
      else if (t.department.type === 'EXPENSE') stats.expenses += amount;
    });

    const netPurchases = stats.purchases - stats.purchaseReturns;
    const netSales = stats.sales - stats.saleReturns;

    return {
      ...stats,
      netPurchases,
      netSales,
      grossProfit: netSales - netPurchases,
      netProfit: netSales - netPurchases - stats.expenses,
    };
  }
}