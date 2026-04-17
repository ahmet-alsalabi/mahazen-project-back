import { ItemsService } from './items.service';
import { CreateItemDto, UpdateItemDto } from './dto';
export declare class ItemsController {
    private readonly itemsService;
    constructor(itemsService: ItemsService);
    findAll(page?: string, limit?: string, search?: string): Promise<import("../../common").ApiResponse<{
        items: {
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
        }[];
        total: number;
        page?: number;
        limit?: number;
        path: string;
    }>>;
    getInventorySummary(): Promise<import("../../common").ApiResponse<{
        items: {
            isLowStock: boolean;
            name: string;
            unit: string;
            currentStock: number;
            minStock: number;
            id: number;
        }[];
        totalItems: number;
        lowStockCount: number;
    }>>;
    getItemsTree(type?: 'MATERIAL' | 'SUPPLY'): Promise<import("../../common").ApiResponse<({
        children: ({
            children: {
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
            }[];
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
        })[];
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
    })[]>>;
    getLeafNodes(type?: 'MATERIAL' | 'SUPPLY'): Promise<import("../../common").ApiResponse<{
        fullPath: string;
        path: any[];
        parent: ({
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
    }[]>>;
    findOne(id: number): Promise<import("../../common").ApiResponse<{
        item: {
            transactions: ({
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
        };
        path: string;
    }>>;
    create(dto: CreateItemDto): Promise<import("../../common").ApiResponse<{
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
        };
        path: string;
    }>>;
    update(id: number, dto: UpdateItemDto): Promise<import("../../common").ApiResponse<{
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
        };
        path: string;
    }>>;
    remove(id: number): Promise<import("../../common").ApiResponse<null>>;
}
