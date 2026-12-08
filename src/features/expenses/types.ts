export interface Expense {
  id: string;
  name: string;
  amount: number;
  category: string;
  receiptUrl?: string | null;
}
