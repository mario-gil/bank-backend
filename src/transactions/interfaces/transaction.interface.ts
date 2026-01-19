// src/transactions/interfaces/transaction.interface.ts
export interface Transaction {
  id: number;
  date: Date;
  description: string;
  amount: number;
  category: string;
  recipient?: string;
  account?: string;
  status: 'completed' | 'pending' | 'failed';
  type: 'income' | 'expense';
}