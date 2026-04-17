import { PrismaService } from '../../prisma/prisma.service';
import { InventoryReportDto } from './dto/inventory-report.dto';
export declare class ReportsService {
    private prisma;
    constructor(prisma: PrismaService);
    getInventoryReport(dto: InventoryReportDto): Promise<any[]>;
    private findAllLeafIdsFormatted;
}
