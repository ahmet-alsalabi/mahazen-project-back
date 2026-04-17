import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  ParseIntPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { ItemsService } from './items.service';
import { CreateItemDto, UpdateItemDto } from './dto';

@ApiTags('Items - المواد')
@Controller('items')
export class ItemsController {
  constructor(private readonly itemsService: ItemsService) {}

  // ----------- READ ALL / SEARCH -----------
  @Get()
  @ApiOperation({ summary: 'الحصول على جميع المواد' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'search', required: false, type: String })
  async findAll(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('search') search?: string,
  ) {
    return this.itemsService.findAll(
      page ? Number(page) : undefined,
      limit ? Number(limit) : undefined,
      search,
    );
  }

  // ----------- INVENTORY SUMMARY -----------
  @Get('summary')
  @ApiOperation({ summary: 'ملخص المخزون' })
  async getInventorySummary() {
    return this.itemsService.getInventorySummary();
  }

  // ----------- ITEMS TREE -----------
  @Get('tree')
  @ApiOperation({ summary: 'الحصول على شجرة المواد أو اللوازم' })
  @ApiQuery({ name: 'type', required: false, enum: ['MATERIAL', 'SUPPLY'] })
  async getItemsTree(@Query('type') type?: 'MATERIAL' | 'SUPPLY') {
    return this.itemsService.getItemsTree(type);
  }

  // ----------- LEAF NODES -----------
  @Get('leaf-nodes')
  @ApiOperation({ summary: 'الحصول على العناصر النهائية فقط (Leaf Nodes)' })
  @ApiQuery({ name: 'type', required: false, enum: ['MATERIAL', 'SUPPLY'] })
  async getLeafNodes(@Query('type') type?: 'MATERIAL' | 'SUPPLY') {
    return this.itemsService.getLeafNodes(type);
  }

  // ----------- READ ONE -----------
  @Get(':id')
  @ApiOperation({ summary: 'الحصول على مادة واحدة' })
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.itemsService.findOne(id);
  }

  // ----------- CREATE -----------
  @Post()
  @ApiOperation({ summary: 'إنشاء مادة جديدة' })
  async create(@Body() dto: CreateItemDto) {
    return this.itemsService.create(dto);
  }

  // ----------- UPDATE -----------
  @Patch(':id')
  @ApiOperation({ summary: 'تحديث مادة' })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateItemDto,
  ) {
    return this.itemsService.update(id, dto);
  }

  // ----------- DELETE -----------
  @Delete(':id')
  @ApiOperation({ summary: 'حذف مادة' })
  async remove(@Param('id', ParseIntPipe) id: number) {
    return this.itemsService.remove(id);
  }
}