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

  @Get('amana-records')
  async getAmanaRecords(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('personId') personId?: string,
  ) {
    return this.reportsService.getAmanaRecords(startDate, endDate, personId ? Number(personId) : undefined);
  }
}
