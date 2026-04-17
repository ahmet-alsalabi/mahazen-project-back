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
exports.DepartmentsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const common_2 = require("../../common");
let DepartmentsService = class DepartmentsService {
    prisma;
    basePath = '/departments';
    constructor(prisma) {
        this.prisma = prisma;
    }
    async findAll() {
        const departments = await this.prisma.department.findMany({
            where: { isActive: true },
            orderBy: { id: 'asc' },
        });
        return (0, common_2.wrapResponse)((0, common_2.formatList)(departments, this.basePath));
    }
    async seedDefaults() {
        const defaults = [
            { name: 'جرد', nameEn: 'Inventory', type: 'INVENTORY', affectsStock: 'INCREASE' },
            { name: 'مشتريات', nameEn: 'Purchases', type: 'PURCHASE', affectsStock: 'INCREASE' },
            { name: 'مبيعات', nameEn: 'Sales', type: 'SALE', affectsStock: 'DECREASE' },
            { name: 'مرتجع مشتريات', nameEn: 'Purchase Returns', type: 'PURCHASE_RETURN', affectsStock: 'DECREASE' },
            { name: 'مرتجع مبيعات', nameEn: 'Sale Returns', type: 'SALE_RETURN', affectsStock: 'INCREASE' },
            { name: 'مصاريف', nameEn: 'Expenses', type: 'EXPENSE', affectsStock: 'NONE' },
        ];
        for (const dept of defaults) {
            await this.prisma.department.upsert({
                where: { type: dept.type },
                update: {},
                create: dept,
            });
        }
        return (0, common_2.wrapResponse)(null, 'تم إنشاء الأقسام الافتراضية بنجاح');
    }
};
exports.DepartmentsService = DepartmentsService;
exports.DepartmentsService = DepartmentsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], DepartmentsService);
//# sourceMappingURL=departments.service.js.map