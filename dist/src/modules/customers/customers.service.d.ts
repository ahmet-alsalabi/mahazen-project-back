import { PrismaService } from '../../prisma/prisma.service';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';
export declare class CustomersService {
    private readonly prisma;
    private readonly basePath;
    constructor(prisma: PrismaService);
    findAll(page?: number, limit?: number, search?: string, type?: string): Promise<import("../../common").ApiResponse<{
        items: {
            balance: number;
            name: string;
            type: import("@prisma/client").$Enums.CustomerType;
            isActive: boolean;
            createdAt: Date;
            updatedAt: Date;
            id: number;
            email: string | null;
            phone: string | null;
            notes: string | null;
        }[];
        total: number;
        page?: number;
        limit?: number;
        path: string;
    }>>;
    findOne(id: number): Promise<import("../../common").ApiResponse<{
        item: {
            calculatedBalance: number;
            transactions: ({
                item: {
                    name: string;
                    nameEn: string | null;
                    type: import("@prisma/client").$Enums.ItemType;
                    isLeaf: boolean;
                    unit: string;
                    initialStock: number;
                    currentStock: number;
                    minStock: number;
                    barcode: string | null;
                    description: string | null;
                    isActive: boolean;
                    createdAt: Date;
                    updatedAt: Date;
                    id: number;
                    parentId: number | null;
                } | null;
                department: {
                    name: string;
                    nameEn: string | null;
                    type: import("@prisma/client").$Enums.DepartmentType;
                    description: string | null;
                    isActive: boolean;
                    createdAt: Date;
                    updatedAt: Date;
                    id: number;
                    affectsStock: import("@prisma/client").$Enums.StockEffect;
                };
            } & {
                createdAt: Date;
                updatedAt: Date;
                id: number;
                notes: string | null;
                customerId: number | null;
                totalAmount: import("@prisma/client-runtime-utils").Decimal;
                payment: import("@prisma/client-runtime-utils").Decimal;
                serialNumber: number;
                departmentId: number;
                itemId: number | null;
                userId: number;
                quantity: number;
                unitPrice: import("@prisma/client-runtime-utils").Decimal;
                discount: import("@prisma/client-runtime-utils").Decimal;
                date: Date;
                warehouse: string | null;
                movementType: string | null;
                reference: string | null;
            })[];
            name: string;
            type: import("@prisma/client").$Enums.CustomerType;
            isActive: boolean;
            createdAt: Date;
            updatedAt: Date;
            id: number;
            email: string | null;
            phone: string | null;
            notes: string | null;
            balance: import("@prisma/client-runtime-utils").Decimal;
        };
        path: string;
    }>>;
    create(dto: CreateCustomerDto): Promise<import("../../common").ApiResponse<{
        item: {
            name: string;
            type: import("@prisma/client").$Enums.CustomerType;
            isActive: boolean;
            createdAt: Date;
            updatedAt: Date;
            id: number;
            email: string | null;
            phone: string | null;
            notes: string | null;
            balance: import("@prisma/client-runtime-utils").Decimal;
        };
        path: string;
    }>>;
    update(id: number, dto: UpdateCustomerDto): Promise<import("../../common").ApiResponse<{
        item: {
            name: string;
            type: import("@prisma/client").$Enums.CustomerType;
            isActive: boolean;
            createdAt: Date;
            updatedAt: Date;
            id: number;
            email: string | null;
            phone: string | null;
            notes: string | null;
            balance: import("@prisma/client-runtime-utils").Decimal;
        };
        path: string;
    }>>;
    remove(id: number): Promise<import("../../common").ApiResponse<null>>;
    getDebtsSummary(): Promise<import("../../common").ApiResponse<{
        payable: {
            total: number;
            details: {
                id: number;
                name: string;
                debt: number;
            }[];
        };
        receivable: {
            total: number;
            details: {
                id: number;
                name: string;
                debt: number;
            }[];
        };
    }>>;
    calculateBalance(customerId: number): Promise<number>;
}
