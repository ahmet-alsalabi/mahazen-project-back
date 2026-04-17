import { Controller, Get, Query } from '@nestjs/common';
import { ReportsService } from './reports.service';
import { InventoryReportDto } from './dto/inventory-report.dto';

@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) { }

  // ----------- READ -----------
  @Get('inventory-movements')
  async getInventoryMovements(@Query() dto: InventoryReportDto) {
    return this.reportsService.getInventoryReport(dto);
  }
}
