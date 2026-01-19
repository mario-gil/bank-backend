// src/transactions/transactions.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { Transaction } from './interfaces/transaction.interface';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { UpdateTransactionDto } from './dto/update-transaction.dto';
import { PaginationQueryDto } from './dto/pagination-query.dto';

// Datos iniciales para pruebas
const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: 1,
    date: new Date('2024-01-15T10:30:00'),
    description: 'Transferencia a Juan Pérez',
    amount: 150.00,
    category: 'Transferencia',
    recipient: 'Juan Pérez',
    account: 'ES12 3456 7890 1234 5678',
    status: 'completed',
    type: 'expense',
  },
  {
    id: 2,
    date: new Date('2024-01-14T09:15:00'),
    description: 'Depósito de nómina',
    amount: 2500.00,
    category: 'Ingreso',
    recipient: 'Empresa S.A.',
    account: 'Nómina',
    status: 'completed',
    type: 'income',
  },
  {
    id: 3,
    date: new Date('2024-01-13T14:20:00'),
    description: 'Compra en Amazon',
    amount: 89.99,
    category: 'Compras online',
    recipient: 'Amazon EU Sarl',
    account: 'VISA **** 1234',
    status: 'pending',
    type: 'expense',
  },
  {
    id: 4,
    date: new Date('2024-01-12T16:45:00'),
    description: 'Recibo de luz',
    amount: 65.30,
    category: 'Facturas',
    recipient: 'Endesa Energía',
    account: 'Domiciliación',
    status: 'completed',
    type: 'expense',
  },
  {
    id: 5,
    date: new Date('2024-01-11T11:00:00'),
    description: 'Retiro cajero',
    amount: 100.00,
    category: 'Efectivo',
    recipient: 'Cajero 12345',
    account: 'Tarjeta débito',
    status: 'failed',
    type: 'expense',
  },
  {
    id: 6,
    date: new Date('2024-01-10T13:20:00'),
    description: 'Ingreso en efectivo',
    amount: 300.00,
    category: 'Efectivo',
    recipient: 'Oficina principal',
    account: 'Efectivo',
    status: 'completed',
    type: 'income',
  },
];

@Injectable()
export class TransactionsService {
  // Clave para almacenar en sesión
  private readonly SESSION_KEY = 'bank_transactions';

  // Obtener transacciones desde sesión o usar iniciales
  private getTransactions(session: any): Transaction[] {
    if (!session[this.SESSION_KEY]) {
      session[this.SESSION_KEY] = [...INITIAL_TRANSACTIONS];
    }
    return session[this.SESSION_KEY];
  }

  // Guardar transacciones en sesión
  private saveTransactions(session: any, transactions: Transaction[]): void {
    session[this.SESSION_KEY] = transactions;
  }

  // Obtener todas las transacciones con paginación
  findAll(
  session: any,
  paginationQuery: PaginationQueryDto,
): { data: Transaction[]; meta: any } {
  const transactions = this.getTransactions(session);
  
  // Debug: verificar tipos
  console.log('=== DEBUG TRANSACCIONES ===');
  transactions.forEach((t, i) => {
    console.log(`Transacción ${i}:`, {
      id: t.id,
      date: t.date,
      dateType: typeof t.date,
      isDate: t.date instanceof Date,
      getTime: typeof t.date.getTime,
    });
  });
  
  // Aplicar filtros
  let filtered = [...transactions];
  
  if (paginationQuery.category) {
    filtered = filtered.filter(
      t => t.category.toLowerCase() === paginationQuery.category.toLowerCase(),
    );
  }
  
  if (paginationQuery.status) {
    filtered = filtered.filter(
      t => t.status.toLowerCase() === paginationQuery.status.toLowerCase(),
    );
  }

  // Ordenar por fecha descendente (con manejo seguro de fechas)
  filtered.sort((a, b) => {
    try {
      // Asegurar que las fechas son objetos Date
      const dateA = a.date instanceof Date ? a.date : new Date(a.date);
      const dateB = b.date instanceof Date ? b.date : new Date(b.date);
      
      // Verificar que son fechas válidas
      if (isNaN(dateA.getTime()) || isNaN(dateB.getTime())) {
        console.warn('Fecha inválida encontrada durante ordenación:', {
          a: a.date,
          b: b.date,
          dateA: dateA,
          dateB: dateB,
        });
        return 0;
      }
      
      return dateB.getTime() - dateA.getTime(); // Más reciente primero
    } catch (error) {
      console.error('Error durante ordenación:', error);
      return 0;
    }
  });

  // Calcular paginación con valores por defecto
  const page = paginationQuery.page || 1;
  const limit = paginationQuery.limit || 5;
  const startIndex = (page - 1) * limit;
  const endIndex = page * limit;

  const paginatedData = filtered.slice(startIndex, endIndex);

  // Metadatos de paginación
  const meta = {
    total: filtered.length,
    page,
    limit,
    totalPages: Math.ceil(filtered.length / limit),
    hasNextPage: endIndex < filtered.length,
    hasPrevPage: startIndex > 0,
  };

  console.log('Paginación aplicada:', { page, limit, startIndex, endIndex });
  console.log('Resultados:', paginatedData.length, 'de', filtered.length);

  return { data: paginatedData, meta };
}

  // Obtener una transacción por ID
  findOne(session: any, id: number): Transaction {
    const transactions = this.getTransactions(session);
    const transaction = transactions.find(t => t.id === id);
    
    if (!transaction) {
      throw new NotFoundException(`Transacción con ID ${id} no encontrada`);
    }
    
    return transaction;
  }

  // Crear nueva transacción
  create(session: any, createTransactionDto: CreateTransactionDto): Transaction {
    const transactions = this.getTransactions(session);
    
    // Generar nuevo ID
    const newId = transactions.length > 0 
      ? Math.max(...transactions.map(t => t.id)) + 1 
      : 1;
    
    const newTransaction: Transaction = {
      id: newId,
      ...createTransactionDto,
    };
    
    transactions.push(newTransaction);
    this.saveTransactions(session, transactions);
    
    return newTransaction;
  }

  // Actualizar transacción completa (PUT)
  update(
    session: any,
    id: number,
    updateTransactionDto: UpdateTransactionDto,
  ): Transaction {
    const transactions = this.getTransactions(session);
    const index = transactions.findIndex(t => t.id === id);
    
    if (index === -1) {
      throw new NotFoundException(`Transacción con ID ${id} no encontrada`);
    }
    
    // Actualizar todos los campos
    const updatedTransaction = {
      ...transactions[index],
      ...updateTransactionDto,
      id, // Mantener el mismo ID
    };
    
    transactions[index] = updatedTransaction;
    this.saveTransactions(session, transactions);
    
    return updatedTransaction;
  }

  // Actualizar parcialmente (PATCH)
  partialUpdate(
    session: any,
    id: number,
    updateTransactionDto: UpdateTransactionDto,
  ): Transaction {
    const transactions = this.getTransactions(session);
    const index = transactions.findIndex(t => t.id === id);
    
    if (index === -1) {
      throw new NotFoundException(`Transacción con ID ${id} no encontrada`);
    }
    
    // Actualizar solo los campos proporcionados
    const updatedTransaction = {
      ...transactions[index],
      ...updateTransactionDto,
      id, // Mantener el mismo ID
    };
    
    transactions[index] = updatedTransaction;
    this.saveTransactions(session, transactions);
    
    return updatedTransaction;
  }

  // Eliminar transacción
  remove(session: any, id: number): void {
    const transactions = this.getTransactions(session);
    const index = transactions.findIndex(t => t.id === id);
    
    if (index === -1) {
      throw new NotFoundException(`Transacción con ID ${id} no encontrada`);
    }
    
    transactions.splice(index, 1);
    this.saveTransactions(session, transactions);
  }

  // Obtener estadísticas
  getStats(session: any): any {
    const transactions = this.getTransactions(session);
    
    const totalIncome = transactions
      .filter(t => t.type === 'income' && t.status === 'completed')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const totalExpenses = transactions
      .filter(t => t.type === 'expense' && t.status === 'completed')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const balance = totalIncome - totalExpenses;
    
    const pendingTransactions = transactions.filter(t => t.status === 'pending').length;
    const failedTransactions = transactions.filter(t => t.status === 'failed').length;
    
    return {
      totalTransactions: transactions.length,
      totalIncome,
      totalExpenses,
      balance,
      pendingTransactions,
      failedTransactions,
      byCategory: this.getStatsByCategory(transactions),
    };
  }

  private getStatsByCategory(transactions: Transaction[]): any {
    const categoryMap = new Map<string, number>();
    
    transactions.forEach(transaction => {
      const current = categoryMap.get(transaction.category) || 0;
      categoryMap.set(transaction.category, current + transaction.amount);
    });
    
    return Array.from(categoryMap.entries()).map(([category, amount]) => ({
      category,
      amount,
    }));
  }
}