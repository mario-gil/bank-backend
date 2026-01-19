// src/transactions/transactions.controller.ts
import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  Session,
  HttpCode,
  HttpStatus,
  ParseIntPipe,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { TransactionsService } from './transactions.service';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { UpdateTransactionDto } from './dto/update-transaction.dto';
import { PaginationQueryDto } from './dto/pagination-query.dto';
import { Transaction } from './interfaces/transaction.interface';

@Controller('transactions')
@UsePipes(new ValidationPipe({ whitelist: true, transform: true }))
export class TransactionsController {
  constructor(private readonly transactionsService: TransactionsService) {}

  // GET /transactions - Obtener todas las transacciones con paginación
  @Get()
  findAll(
    @Session() session: any,
    @Query() paginationQuery: PaginationQueryDto,
  ) {
    return this.transactionsService.findAll(session, paginationQuery);
  }

  // GET /transactions/stats - Obtener estadísticas
  @Get('stats')
  getStats(@Session() session: any) {
    return this.transactionsService.getStats(session);
  }

  // GET /transactions/:id - Obtener una transacción por ID
  @Get(':id')
  findOne(
    @Session() session: any,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.transactionsService.findOne(session, id);
  }

  // POST /transactions - Crear nueva transacción
  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(
    @Session() session: any,
    @Body() createTransactionDto: CreateTransactionDto,
  ) {
    return this.transactionsService.create(session, createTransactionDto);
  }

  // PUT /transactions/:id - Actualizar transacción completa
  @Put(':id')
  update(
    @Session() session: any,
    @Param('id', ParseIntPipe) id: number,
    @Body() updateTransactionDto: UpdateTransactionDto,
  ) {
    return this.transactionsService.update(session, id, updateTransactionDto);
  }

  // PATCH /transactions/:id - Actualizar transacción parcialmente
  @Patch(':id')
  partialUpdate(
    @Session() session: any,
    @Param('id', ParseIntPipe) id: number,
    @Body() updateTransactionDto: UpdateTransactionDto,
  ) {
    return this.transactionsService.partialUpdate(session, id, updateTransactionDto);
  }

  // DELETE /transactions/:id - Eliminar transacción
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(
    @Session() session: any,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.transactionsService.remove(session, id);
  }
}