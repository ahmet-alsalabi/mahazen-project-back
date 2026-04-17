import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  BadRequestException,
  ParseIntPipe,
} from '@nestjs/common';
import { TransactionsService } from './transactions.service';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { UpdateTransactionDto } from './dto/update-transaction.dto';

@Controller('transactions')
export class TransactionsController {
  constructor(private readonly transactionsService: TransactionsService) {}

  // ----------- CREATE -----------
  @Post()
  async create(@Body() dto: CreateTransactionDto) {
    return this.transactionsService.createWithDefaultUser(dto);
  }

  // ----------- GET ALL (WITH FILTERS) -----------
  @Get()
  async findAll(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('departmentId') departmentId?: string,
    @Query('customerId') customerId?: string,
    @Query('itemId') itemId?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.transactionsService.findAll(
      page ? Number(page) : undefined,
      limit ? Number(limit) : undefined,
      departmentId ? Number(departmentId) : undefined,
      customerId ? Number(customerId) : undefined,
      itemId ? Number(itemId) : undefined,
      startDate,
      endDate,
    );
  }

  // ----------- FINANCIAL SUMMARY -----------
  @Get('summary')
  async getFinancialSummary(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.transactionsService.getFinancialSummary(startDate, endDate);
  }

  // ----------- GET ONE -----------
  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.transactionsService.findOne(Number(id));
  }

  // ----------- UPDATE -----------
  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateTransactionDto,
  ) {
    return this.transactionsService.update(Number(id), dto);
  }

  // ----------- DELETE -----------
  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.transactionsService.remove(Number(id));
  }
}