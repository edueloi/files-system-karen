
export enum TransactionType {
  INCOME = 'INCOME',
  EXPENSE = 'EXPENSE'
}

export enum PaymentMethod {
  PIX = 'PIX',
  CARD = 'CARD',
  CASH = 'CASH',
  TRANSFER = 'TRANSFER'
}

export enum ReceiptStatus {
  PENDING = 'PENDING',
  ISSUED = 'ISSUED',
  CANCELLED = 'CANCELLED'
}

export enum TransactionStatus {
  PAID = 'PAID',
  PENDING = 'PENDING',
  OVERDUE = 'OVERDUE'
}

export interface Transaction {
  id: string;
  date: string;
  description: string; // Used as the Service name
  payerName?: string;
  beneficiaryName?: string;
  amount: number;
  type: TransactionType;
  category: string;
  method: PaymentMethod;
  status: TransactionStatus;
  receiptStatus?: ReceiptStatus;
  tags: string[];
  isRecurring?: boolean;
  payerCpf?: string;
  beneficiaryCpf?: string;
  observation?: string;
}

export interface ProvisionRule {
  name: string;
  percentage: number; // e.g., 20% for INSS
  base: 'NET' | 'GROSS';
}

export interface FinancialSummary {
  totalIncome: number;
  totalExpense: number;
  netResult: number;
  provisions: { name: string; amount: number }[];
  liquidResult: number;
}
