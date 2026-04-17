import { PrismaService } from '../../prisma/prisma.service';
export declare class DepartmentsService {
    private readonly prisma;
    private readonly basePath;
    constructor(prisma: PrismaService);
    findAll(): Promise<import("../../common").ApiResponse<{
        items: {
            name: string;
            nameEn: string | null;
            type: import("@prisma/client").$Enums.DepartmentType;
            description: string | null;
            isActive: boolean;
            createdAt: Date;
            updatedAt: Date;
            id: number;
            affectsStock: import("@prisma/client").$Enums.StockEffect;
        }[];
        total: number;
        page?: number;
        limit?: number;
        path: string;
    }>>;
    seedDefaults(): Promise<import("../../common").ApiResponse<null>>;
}
