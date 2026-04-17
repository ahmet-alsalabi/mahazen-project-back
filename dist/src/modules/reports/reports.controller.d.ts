import { ReportsService } from './reports.service';
import { InventoryReportDto } from './dto/inventory-report.dto';
export declare class ReportsController {
    private readonly reportsService;
    constructor(reportsService: ReportsService);
    getInventoryMovements(dto: InventoryReportDto): Promise<any[]>;
}
