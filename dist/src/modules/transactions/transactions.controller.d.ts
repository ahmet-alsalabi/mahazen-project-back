import { TransactionsService } from './transactions.service';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { UpdateTransactionDto } from './dto/update-transaction.dto';
export declare class TransactionsController {
    private readonly transactionsService;
    constructor(transactionsService: TransactionsService);
    create(dto: CreateTransactionDto): Promise<import("../../common").ApiResponse<{
        item: {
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
            customer: {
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
        };
        path: string;
    }>>;
    findAll(page?: string, limit?: string, departmentId?: string, customerId?: string, itemId?: string, startDate?: string, endDate?: string): Promise<import("../../common").ApiResponse<{
        items: ({
            item: ({
                parent: {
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
            } & {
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
            }) | null;
            user: {
                name: string;
                id: number;
            };
            customer: {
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
        total: number;
        page?: number;
        limit?: number;
        path: string;
    }>>;
    getFinancialSummary(startDate?: string, endDate?: string): Promise<import("../../common").ApiResponse<{
        netPurchases: number;
        netSales: number;
        grossProfit: number;
        netProfit: number;
        purchases: number;
        purchaseReturns: number;
        sales: number;
        saleReturns: number;
        expenses: number;
        totalPayments: number;
    }>>;
    findOne(id: string): Promise<import("../../common").ApiResponse<{
        item: {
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
            user: {
                name: string;
                id: number;
            };
            customer: {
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
        };
        path: string;
    }>>;
    update(id: string, dto: UpdateTransactionDto): Promise<import("../../common").ApiResponse<{
        item: {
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
            customer: {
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
        };
        path: string;
    }>>;
    remove(id: string): Promise<import("../../common").ApiResponse<null>>;
}
