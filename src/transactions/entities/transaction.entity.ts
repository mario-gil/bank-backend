// src/transactions/entities/transaction.entity.ts
import { IsDate, IsEnum, IsNumber, IsString, IsOptional, Min, MaxLength } from 'class-validator';
import { Type } from 'class-transformer';

export class TransactionEntity {
  @IsNumber()
  id: number;

  @IsDate()
  @Type(() => Date)
  date: Date;

  @IsString()
  @MaxLength(255)
  description: string;

  @IsNumber()
  @Min(0.01)
  amount: number;

  @IsString()
  @MaxLength(100)
  category: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  recipient?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  account?: string;

  @IsEnum(['completed', 'pending', 'failed'])
  status: 'completed' | 'pending' | 'failed';

  @IsEnum(['income', 'expense'])
  type: 'income' | 'expense';
}