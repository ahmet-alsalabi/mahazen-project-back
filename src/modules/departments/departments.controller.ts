import { Controller, Get, Post } from '@nestjs/common';
import { DepartmentsService } from './departments.service';

@Controller('departments')
export class DepartmentsController {
  constructor(private readonly departmentsService: DepartmentsService) {}

  // ----------- READ ALL -----------
  @Get()
  async findAll() {
    return this.departmentsService.findAll();
  }

  // ----------- SEED DEFAULTS -----------
  @Post('seed')
  async seedDefaults() {
    return this.departmentsService.seedDefaults();
  }
}