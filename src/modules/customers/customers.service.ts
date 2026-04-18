import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { wrapResponse, formatSingle, formatList, paginationParams, Messages } from '../../common';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';

@Injectable()
export class CustomersService {
  private readonly basePath = '/customers';

  constructor(private readonly prisma: PrismaService) {}

  // ----------- READ ALL / SEARCH -----------
  async findAll(page?: number, limit?: number, search?: string, type?: string) {
    const { skip, take } = paginationParams(page, limit);

    const where: any = {};

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { phone: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (type) {
      where.type = type;
    }

    const [customers, total] = await Promise.all([
      this.prisma.customer.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.customer.count({ where }),
    ]);

    // Lazy update for balances to ensure UI consistency
    const customersWithBalance = await Promise.all(
      customers.map(async (customer) => {
        const balance = await this.calculateBalance(customer.id);

        if (Number(customer.balance) !== balance) {
          await this.prisma.customer.update({
            where: { id: customer.id },
            data: { balance },
          });
        }

        return { ...customer, balance };
      }),
    );

    return wrapResponse(
      formatList(customersWithBalance, this.basePath, total, page, limit),
      Messages.CUSTOMERS_RETRIEVED,
    );
  }

  // ----------- READ ONE -----------
  async findOne(id: number) {
    const customer = await this.prisma.customer.findUnique({
      where: { id },
      include: {
        transactions: {
          take: 20,
          orderBy: { date: 'desc' },
          include: { department: true, item: true },
        },
      },
    });

    if (!customer) {
      throw new NotFoundException(Messages.CUSTOMER_NOT_FOUND);
    }

    const balance = await this.calculateBalance(id);

    return wrapResponse(
      formatSingle({ ...customer, calculatedBalance: balance }, this.basePath),
      Messages.CUSTOMER_RETRIEVED,
    );
  }

  // ----------- CREATE -----------
  async create(dto: CreateCustomerDto) {
    const customer = await this.prisma.customer.create({
      data: dto,
    });

    return wrapResponse(
      formatSingle(customer, this.basePath),
      Messages.CUSTOMER_CREATED,
    );
  }

  // ----------- UPDATE -----------
  async update(id: number, dto: UpdateCustomerDto) {
    // Check if exists
    await this.findOne(id);

    const updated = await this.prisma.customer.update({
      where: { id },
      data: dto,
    });

    return wrapResponse(
      formatSingle(updated, this.basePath),
      Messages.CUSTOMER_UPDATED,
    );
  }

  // ----------- DELETE -----------
  async remove(id: number) {
    await this.findOne(id);

    return await this.prisma.$transaction(async (tx) => {
      // Clean up orphaned transactions
      await tx.transaction.deleteMany({
        where: { customerId: id },
      });

      await tx.customer.delete({
        where: { id },
      });

      return wrapResponse(null, Messages.CUSTOMER_DELETED);
    });
  }

  // ----------- DEBTS SUMMARY -----------
  async getDebtsSummary() {
    const [suppliers, customers] = await Promise.all([
      this.prisma.customer.findMany({
        where: { type: 'SUPPLIER', isActive: true },
        include: { transactions: { include: { department: true } } },
      }),
      this.prisma.customer.findMany({
        where: { type: 'CUSTOMER', isActive: true },
        include: { transactions: { include: { department: true } } },
      }),
    ]);

    let totalPayable = 0;
    let totalReceivable = 0;

    const payableDetails = suppliers
      .map((sup) => {
        let debt = 0;
        sup.transactions.forEach((t) => {
          if (t.department.type === 'PURCHASE') {
            debt += Number(t.totalAmount) - Number(t.payment);
          } else if (t.department.type === 'PURCHASE_RETURN') {
            debt -= Number(t.totalAmount);
          }
        });
        totalPayable += debt;
        return { id: sup.id, name: sup.name, debt };
      })
      .filter((s) => s.debt > 0);

    const receivableDetails = customers
      .map((cust) => {
        let debt = 0;
        cust.transactions.forEach((t) => {
          if (t.department.type === 'SALE') {
            debt += Number(t.totalAmount) - Number(t.payment);
          } else if (t.department.type === 'SALE_RETURN') {
            debt -= Number(t.totalAmount);
          }
        });
        totalReceivable += debt;
        return { id: cust.id, name: cust.name, debt };
      })
      .filter((c) => c.debt > 0);

    return wrapResponse({
      payable: { total: totalPayable, details: payableDetails },
      receivable: { total: totalReceivable, details: receivableDetails },
    });
  }

  // ----------- UTILS / CALCULATIONS -----------
  async calculateBalance(customerId: number) {
    const result = await this.prisma.transaction.aggregate({
      where: { customerId },
      _sum: {
        totalAmount: true,
        payment: true,
      },
    });

    const total = Number(result._sum.totalAmount || 0);
    const paid = Number(result._sum.payment || 0);

    return Number((total - paid).toFixed(2));
  }
}