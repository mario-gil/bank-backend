// src/transactions/dto/create-transaction.dto.ts
import { IsDate, IsEnum, IsNumber, IsString, IsOptional, Min, MaxLength, IsPositive } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateTransactionDto {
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
  status: 'completed' | 'pending' | 'failed' = 'pending';

  @IsEnum(['income', 'expense'])
  type: 'income' | 'expense';
}