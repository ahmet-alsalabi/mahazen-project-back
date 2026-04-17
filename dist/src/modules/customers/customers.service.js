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
exports.CustomersService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const common_2 = require("../../common");
let CustomersService = class CustomersService {
    prisma;
    basePath = '/customers';
    constructor(prisma) {
        this.prisma = prisma;
    }
    async findAll(page, limit, search, type) {
        const { skip, take } = (0, common_2.paginationParams)(page, limit);
        const where = {};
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
        const customersWithBalance = await Promise.all(customers.map(async (customer) => {
            const balance = await this.calculateBalance(customer.id);
            if (Number(customer.balance) !== balance) {
                await this.prisma.customer.update({
                    where: { id: customer.id },
                    data: { balance },
                });
            }
            return { ...customer, balance };
        }));
        return (0, common_2.wrapResponse)((0, common_2.formatList)(customersWithBalance, this.basePath, total, page, limit));
    }
    async findOne(id) {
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
            throw new common_1.NotFoundException(`العميل رقم ${id} غير موجود`);
        }
        const balance = await this.calculateBalance(id);
        return (0, common_2.wrapResponse)((0, common_2.formatSingle)({ ...customer, calculatedBalance: balance }, this.basePath));
    }
    async create(dto) {
        const customer = await this.prisma.customer.create({
            data: dto,
        });
        return (0, common_2.wrapResponse)((0, common_2.formatSingle)(customer, this.basePath), 'تم إنشاء العميل بنجاح');
    }
    async update(id, dto) {
        await this.findOne(id);
        const updated = await this.prisma.customer.update({
            where: { id },
            data: dto,
        });
        return (0, common_2.wrapResponse)((0, common_2.formatSingle)(updated, this.basePath), 'تم تحديث العميل بنجاح');
    }
    async remove(id) {
        await this.findOne(id);
        return await this.prisma.$transaction(async (tx) => {
            await tx.transaction.deleteMany({
                where: { customerId: id },
            });
            await tx.customer.delete({
                where: { id },
            });
            return (0, common_2.wrapResponse)(null, 'تم حذف العميل مع جميع معاملاته بنجاح');
        });
    }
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
                }
                else if (t.department.type === 'PURCHASE_RETURN') {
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
                }
                else if (t.department.type === 'SALE_RETURN') {
                    debt -= Number(t.totalAmount);
                }
            });
            totalReceivable += debt;
            return { id: cust.id, name: cust.name, debt };
        })
            .filter((c) => c.debt > 0);
        return (0, common_2.wrapResponse)({
            payable: { total: totalPayable, details: payableDetails },
            receivable: { total: totalReceivable, details: receivableDetails },
        });
    }
    async calculateBalance(customerId) {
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
};
exports.CustomersService = CustomersService;
exports.CustomersService = CustomersService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], CustomersService);
//# sourceMappingURL=customers.service.js.map