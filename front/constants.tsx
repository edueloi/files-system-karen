
import { TransactionType, PaymentMethod, TransactionStatus, ReceiptStatus, Transaction, ProvisionRule } from './types';

export const CATEGORIES = {
  INCOME: [
    'Sessão Individual', 
    'Pacote Semanal', 
    'Pacote Quinzenal', 
    'Pacote Mensal', 
    'Sessão Mensal', 
    'Avaliação Psicológica', 
    'Supervisão', 
    'Palestra/Curso'
  ],
  EXPENSE: ['Aluguel', 'Plataformas (Doctoralia, etc)', 'Contador', 'Marketing', 'Internet/Energia', 'Materiais', 'Educação Continuada']
};

export const DEFAULT_PROVISION_RULES: ProvisionRule[] = [
  { name: 'INSS Autônomo', percentage: 20, base: 'GROSS' },
  { name: 'IRPF Estimado', percentage: 15, base: 'NET' },
  { name: 'Reserva de Férias', percentage: 8.33, base: 'NET' },
  { name: 'Reserva 13º/Emergência', percentage: 10, base: 'NET' }
];

export const MOCK_TRANSACTIONS: Transaction[] = [];
