export type TransactionType = 'income' | 'expense';

export type TransactionCategory =
  | 'Groceries'
  | 'Salary'
  | 'Gas'
  | 'Shopping'
  | 'Rent'
  | 'Dining Out';

export interface Transaction {
  id: string;
  amount: number;
  type: TransactionType;
  category: TransactionCategory;
  date: string; // ISO date string
  note?: string;
  createdAt: string; // ISO date string
}

export interface FinancialSummary {
  currentBalance: number;
  totalIncome: number;
  totalExpenses: number;
}
