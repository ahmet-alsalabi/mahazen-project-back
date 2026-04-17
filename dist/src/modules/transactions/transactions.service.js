"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TransactionsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const common_2 = require("../../common");
const items_service_1 = require("../items/items.service");
let TransactionsService = class TransactionsService {
    prisma;
    itemsService;
    basePath = '/transactions';
    constructor(prisma, itemsService) {
        this.prisma = prisma;
        this.itemsService = itemsService;
    }
    async findAll(page, limit, departmentId, customerId, itemId, startDate, endDate) {
        const { skip, take } = (0, common_2.paginationParams)(page, limit);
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
        return (0, common_2.wrapResponse)((0, common_2.formatList)(transactions, this.basePath, total, page, limit));
    }
    async findOne(id) {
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
            throw new common_1.NotFoundException(`المعاملة رقم ${id} غير موجودة`);
        }
        return (0, common_2.wrapResponse)((0, common_2.formatSingle)(transaction, this.basePath));
    }
    async createWithDefaultUser(dto) {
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
    async create(dto, userId) {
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
        if (dto.itemId) {
            await this.itemsService.syncItemStock(dto.itemId);
        }
        if (dto.customerId)
            await this.refreshCustomerBalance(dto.customerId);
        return (0, common_2.wrapResponse)((0, common_2.formatSingle)(createdTransaction, this.basePath), 'تم إنشاء المعاملة بنجاح');
    }
    async update(id, dto) {
        const existing = await this.prisma.transaction.findUnique({ where: { id } });
        if (!existing)
            throw new common_1.NotFoundException('المعاملة غير موجودة');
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
        const affectedItems = new Set();
        if (existing.itemId)
            affectedItems.add(existing.itemId);
        if (dto.itemId && dto.itemId !== existing.itemId)
            affectedItems.add(dto.itemId);
        await Promise.all(Array.from(affectedItems).map((itemId) => this.itemsService.syncItemStock(itemId)));
        if (existing.customerId)
            await this.refreshCustomerBalance(existing.customerId);
        if (dto.customerId && dto.customerId !== existing.customerId) {
            await this.refreshCustomerBalance(dto.customerId);
        }
        return (0, common_2.wrapResponse)((0, common_2.formatSingle)(updated, this.basePath), 'تم تحديث المعاملة بنجاح');
    }
    async remove(id) {
        const transaction = await this.prisma.transaction.findUnique({ where: { id } });
        if (!transaction)
            throw new common_1.NotFoundException('المعاملة غير موجودة');
        await this.prisma.transaction.delete({ where: { id } });
        if (transaction.itemId) {
            await this.itemsService.syncItemStock(transaction.itemId);
        }
        if (transaction.customerId) {
            await this.refreshCustomerBalance(transaction.customerId);
        }
        return (0, common_2.wrapResponse)(null, 'تم حذف المعاملة بنجاح');
    }
    async getFinancialSummary(startDate, endDate) {
        const where = this.buildWhereClause(undefined, undefined, undefined, startDate, endDate);
        const transactions = await this.prisma.transaction.findMany({
            where,
            include: { department: true },
        });
        const summary = this.calculateFinancialMetrics(transactions);
        return (0, common_2.wrapResponse)(summary);
    }
    buildWhereClause(deptId, custId, itemId, start, end) {
        const where = {};
        if (deptId)
            where.departmentId = deptId;
        if (custId)
            where.customerId = custId;
        if (itemId)
            where.itemId = itemId;
        if (start || end) {
            where.date = {};
            if (start)
                where.date.gte = new Date(start);
            if (end)
                where.date.lte = new Date(end);
        }
        return where;
    }
    async validateDepartment(id) {
        const dept = await this.prisma.department.findUnique({ where: { id } });
        if (!dept)
            throw new common_1.BadRequestException('القسم غير موجود');
        return dept;
    }
    async refreshCustomerBalance(customerId) {
        const customer = await this.prisma.customer.findUnique({
            where: { id: customerId },
            include: { transactions: { include: { department: true } } },
        });
        if (!customer)
            return;
        let balance = 0;
        for (const trans of customer.transactions) {
            const amount = Number(trans.totalAmount);
            const payment = Number(trans.payment);
            if (customer.type === 'SUPPLIER') {
                if (trans.department.type === 'PURCHASE')
                    balance += amount - payment;
                else if (trans.department.type === 'PURCHASE_RETURN')
                    balance -= amount;
            }
            else {
                if (trans.department.type === 'SALE')
                    balance += amount - payment;
                else if (trans.department.type === 'SALE_RETURN')
                    balance -= amount;
            }
        }
        await this.prisma.customer.update({ where: { id: customerId }, data: { balance } });
    }
    calculateFinancialMetrics(transactions) {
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
            if (t.department.type === 'PURCHASE')
                stats.purchases += amount;
            else if (t.department.type === 'PURCHASE_RETURN')
                stats.purchaseReturns += amount;
            else if (t.department.type === 'SALE')
                stats.sales += amount;
            else if (t.department.type === 'SALE_RETURN')
                stats.saleReturns += amount;
            else if (t.department.type === 'EXPENSE')
                stats.expenses += amount;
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
};
exports.TransactionsService = TransactionsService;
exports.TransactionsService = TransactionsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        items_service_1.ItemsService])
], TransactionsService);
//# sourceMappingURL=transactions.service.js.map