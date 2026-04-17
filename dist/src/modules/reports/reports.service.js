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
exports.ReportsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const client_1 = require("@prisma/client");
let ReportsService = class ReportsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getInventoryReport(dto) {
        let targetItemIds = [];
        if (dto.rootItemId) {
            targetItemIds = await this.findAllLeafIdsFormatted(dto.rootItemId);
        }
        else {
            const leaves = await this.prisma.item.findMany({
                where: { isLeaf: true, isActive: true },
                select: { id: true },
            });
            targetItemIds = leaves.map((i) => i.id);
        }
        if (targetItemIds.length === 0)
            return [];
        const items = await this.prisma.item.findMany({
            where: { id: { in: targetItemIds } },
            select: {
                id: true,
                name: true,
                type: true,
                unit: true,
            },
        });
        const where = {
            itemId: { in: targetItemIds },
        };
        if (dto.startDate) {
            where.date = { ...where.date, gte: new Date(dto.startDate) };
        }
        if (dto.endDate) {
            where.date = { ...where.date, lte: new Date(dto.endDate) };
        }
        if (dto.departmentId) {
            where.departmentId = dto.departmentId;
        }
        if (dto.personId) {
            where.customerId = dto.personId;
        }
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
        const reportMap = new Map();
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
        transactions.forEach((tx) => {
            if (!tx.itemId)
                return;
            const row = reportMap.get(tx.itemId);
            if (!row)
                return;
            const qty = tx.quantity;
            const type = tx.department.type;
            switch (type) {
                case client_1.DepartmentType.INVENTORY:
                    row.inventoryCount += qty;
                    break;
                case client_1.DepartmentType.PURCHASE:
                    row.purchases += qty;
                    break;
                case client_1.DepartmentType.PURCHASE_RETURN:
                    row.purchaseReturns += qty;
                    break;
                case client_1.DepartmentType.SALE:
                    row.sales += qty;
                    break;
                case client_1.DepartmentType.SALE_RETURN:
                    row.salesReturns += qty;
                    break;
            }
        });
        const result = Array.from(reportMap.values()).map((row) => {
            row.finalBalance =
                row.inventoryCount +
                    (row.purchases - row.purchaseReturns) -
                    (row.sales - row.salesReturns);
            return row;
        });
        return result;
    }
    async findAllLeafIdsFormatted(rootId) {
        const allItems = await this.prisma.item.findMany({
            select: { id: true, parentId: true, isLeaf: true },
        });
        const leaves = [];
        const queue = [rootId];
        const rootItem = allItems.find(i => i.id === rootId);
        if (rootItem && rootItem.isLeaf)
            return [rootId];
        while (queue.length > 0) {
            const currentId = queue.shift();
            const children = allItems.filter((i) => i.parentId === currentId);
            for (const child of children) {
                if (child.isLeaf) {
                    leaves.push(child.id);
                }
                else {
                    queue.push(child.id);
                }
            }
        }
        return leaves;
    }
};
exports.ReportsService = ReportsService;
exports.ReportsService = ReportsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ReportsService);
//# sourceMappingURL=reports.service.js.map