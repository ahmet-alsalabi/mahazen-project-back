import {
  IsNumber,
  IsOptional,
  IsString,
  IsDateString,
  Min,
  IsNotEmpty,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateTransactionDto {
  @IsDateString()
  @IsOptional()
  date?: string;

  @IsNumber()
  @Type(() => Number)
  @IsNotEmpty()
  departmentId!: number;

  @IsNumber()
  @Type(() => Number)
  @IsOptional()
  customerId?: number;

  @IsNumber()
  @Type(() => Number)
  @IsOptional()
  itemId?: number;

  @IsNumber()
  @Type(() => Number)
  @Min(0)
  @IsNotEmpty()
  quantity!: number;

  @IsNumber()
  @Type(() => Number)
  @Min(0)
  @IsNotEmpty()
  unitPrice!: number;

  @IsNumber()
  @Type(() => Number)
  @IsOptional()
  @Min(0)
  payment?: number;

  @IsString()
  @IsOptional()
  notes?: string;

  @IsString()
  @IsOptional()
  reference?: string;

  @IsString()
  @IsOptional()
  warehouse?: string;

  @IsString()
  @IsOptional()
  movementType?: string;
}