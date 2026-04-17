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
exports.ItemsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const common_2 = require("../../common");
const common_3 = require("@nestjs/common");
let ItemsService = class ItemsService {
    prisma;
    basePath = '/items';
    constructor(prisma) {
        this.prisma = prisma;
    }
    async findAll(page, limit, search) {
        const { skip, take } = (0, common_2.paginationParams)(page, limit);
        const where = search
            ? {
                OR: [
                    { name: { contains: search, mode: 'insensitive' } },
                    { nameEn: { contains: search, mode: 'insensitive' } },
                    { barcode: { contains: search, mode: 'insensitive' } },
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
        return (0, common_2.wrapResponse)((0, common_2.formatList)(items, this.basePath, total, page, limit));
    }
    async findOne(id) {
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
            throw new common_1.NotFoundException(`المادة رقم ${id} غير موجودة`);
        }
        return (0, common_2.wrapResponse)((0, common_2.formatSingle)(item, this.basePath));
    }
    async create(dto) {
        await this.validateNoCycle(0, dto.parentId);
        const item = await this.prisma.item.create({
            data: {
                name: dto.name,
                parentId: dto.parentId,
                type: dto.type || 'MATERIAL',
                minStock: dto.minStock || 0,
            },
        });
        return (0, common_2.wrapResponse)((0, common_2.formatSingle)(item, this.basePath));
    }
    async update(id, dto) {
        await this.validateNoCycle(id, dto.parentId);
        await this.findOne(id);
        if (dto.parentId) {
            const isCycle = await this.checkIfCycle(id, dto.parentId);
            if (isCycle) {
                throw new common_3.BadRequestException('لا يمكن اختيار عنصر فرعي كأب (Cycle)');
            }
        }
        const item = await this.prisma.item.update({
            where: { id },
            data: dto,
        });
        return (0, common_2.wrapResponse)((0, common_2.formatSingle)(item, this.basePath), 'تم تحديث المادة بنجاح');
    }
    async remove(id) {
        await this.findOne(id);
        await this.prisma.item.delete({ where: { id } });
        return (0, common_2.wrapResponse)(null, 'تم حذف المادة بنجاح');
    }
    async syncItemStock(itemId) {
        const item = await this.prisma.item.findUnique({
            where: { id: itemId },
            select: { initialStock: true },
        });
        if (!item)
            return;
        const inboundTypes = ['INVENTORY', 'PURCHASE', 'SALE_RETURN'];
        const outboundTypes = ['SALE', 'PURCHASE_RETURN', 'EXPENSE'];
        const [inbound, outbound] = await Promise.all([
            this.prisma.transaction.aggregate({
                where: { itemId, department: { type: { in: inboundTypes } } },
                _sum: { quantity: true },
            }),
            this.prisma.transaction.aggregate({
                where: { itemId, department: { type: { in: outboundTypes } } },
                _sum: { quantity: true },
            }),
        ]);
        const newStock = item.initialStock +
            (inbound._sum.quantity ?? 0) -
            (outbound._sum.quantity ?? 0);
        await this.prisma.item.update({
            where: { id: itemId },
            data: { currentStock: newStock },
        });
    }
    async checkIfCycle(itemId, newParentId) {
        let currentId = newParentId;
        while (currentId) {
            if (currentId === itemId)
                return true;
            const parent = await this.prisma.item.findUnique({
                where: { id: currentId },
                select: { parentId: true },
            });
            if (!parent)
                break;
            currentId = parent.parentId;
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
        return (0, common_2.wrapResponse)({
            items: summary,
            totalItems: items.length,
            lowStockCount,
        });
    }
    async getItemsTree(type) {
        const where = { parentId: null };
        if (type) {
            where.type = type;
        }
        const rootItems = await this.prisma.item.findMany({
            where,
            include: {
                children: {
                    include: {
                        children: true,
                    },
                },
            },
            orderBy: { name: 'asc' },
        });
        return (0, common_2.wrapResponse)(rootItems);
    }
    async getLeafNodes(type) {
        const where = {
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
        const formattedNodes = leafNodes.map((item) => {
            const path = [];
            let current = item;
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
        return (0, common_2.wrapResponse)(formattedNodes);
    }
    async validateNoCycle(itemId, parentId) {
        if (!parentId)
            return;
        if (itemId === parentId) {
            throw new common_3.BadRequestException('لا يمكن ربط العنصر بنفسه');
        }
        let current = await this.prisma.item.findUnique({
            where: { id: parentId },
            select: { id: true, parentId: true },
        });
        while (current) {
            if (current.parentId === itemId) {
                throw new common_3.BadRequestException('لا يمكن إنشاء حلقة (cycle)');
            }
            if (!current.parentId)
                break;
            current = await this.prisma.item.findUnique({
                where: { id: current.parentId },
                select: { id: true, parentId: true },
            });
        }
    }
};
exports.ItemsService = ItemsService;
exports.ItemsService = ItemsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ItemsService);
//# sourceMappingURL=items.service.js.map