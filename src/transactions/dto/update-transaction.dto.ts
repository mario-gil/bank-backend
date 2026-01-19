// src/transactions/dto/update-transaction.dto.ts
import { IsDate, IsEnum, IsNumber, IsString, IsOptional, Min, MaxLength } from 'class-validator';
import { Type } from 'class-transformer';

export class UpdateTransactionDto {
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  date?: Date;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  description?: string;

  @IsOptional()
  @IsNumber()
  @Min(0.01)
  amount?: number;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  category?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  recipient?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  account?: string;

  @IsOptional()
  @IsEnum(['completed', 'pending', 'failed'])
  status?: 'completed' | 'pending' | 'failed';

  @IsOptional()
  @IsEnum(['income', 'expense'])
  type?: 'income' | 'expense';
}