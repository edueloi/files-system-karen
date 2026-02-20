
import React, { useMemo } from 'react';
import { Transaction, TransactionType, FinancialSummary } from '../types';
import { FileText, Download, TrendingUp, TrendingDown, DollarSign, PieChart, Inbox } from 'lucide-react';

interface ReportsProps {
  transactions: Transaction[];
  summary: FinancialSummary;
}

export const Reports: React.FC<ReportsProps> = ({ summary, transactions }) => {
  const currentMonthLabel = useMemo(() => {
    return new Date().toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  }, []);

  const ticketMedio = useMemo(() => {
    const incomeTransactions = transactions.filter(t => t.type === TransactionType.INCOME);
    if (incomeTransactions.length === 0) return 0;
    return summary.totalIncome / incomeTransactions.length;
  }, [transactions, summary]);

  const inadimplencia = useMemo(() => {
    return transactions
      .filter(t => t.type === TransactionType.INCOME && (t.status as string) === 'OVERDUE')
      .reduce((acc, t) => acc + t.amount, 0);
  }, [transactions]);

  const fixasVariaveisPerc = useMemo(() => {
    const despesas = transactions.filter(t => t.type === TransactionType.EXPENSE);
    if (despesas.length === 0) return 0;
    const fixas = despesas.filter(t => t.tags.some(tag => tag.toLowerCase().includes('fixa'))).reduce((acc, t) => acc + t.amount, 0);
    return (fixas / summary.totalExpense) * 100;
  }, [transactions, summary]);

  if (transactions.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center py-20 text-center">
        <div className="w-20 h-20 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mb-6">
          <FileText size={40} />
        </div>
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Relatórios Indisponíveis</h2>
        <p className="text-slate-500 max-w-md">
          A DRE e os demonstrativos financeiros serão gerados automaticamente assim que houverem lançamentos no Livro Caixa.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Relatórios & DRE</h2>
          <p className="text-slate-500">Demonstrativo de Resultados do Exercício e Fluxo de Caixa.</p>
        </div>
        <div className="flex gap-2">
          <button className="flex items-center gap-2 px-4 py-2 text-sm font-medium bg-white border border-slate-200 rounded-lg text-slate-700 shadow-sm hover:bg-slate-50 transition-colors">
            <Download size={16} /> PDF
          </button>
          <button className="flex items-center gap-2 px-4 py-2 text-sm font-medium bg-white border border-slate-200 rounded-lg text-slate-700 shadow-sm hover:bg-slate-50 transition-colors">
            <Download size={16} /> CSV
          </button>
        </div>
      </div>

      {/* DRE Simplificada */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="bg-slate-50 p-4 border-b border-slate-200 flex items-center gap-2">
          <FileText size={20} className="text-indigo-600" />
          <h3 className="font-bold text-slate-800 capitalize">DRE Simplificada - {currentMonthLabel}</h3>
        </div>
        <div className="p-6 space-y-4">
          <div className="flex justify-between items-center py-2 border-b border-slate-100">
            <span className="font-medium text-slate-700">Receita Bruta Total</span>
            <span className="font-bold text-emerald-600">R$ {summary.totalIncome.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
          </div>
          
          <div className="flex justify-between items-center py-2 border-b border-slate-100">
            <span className="font-medium text-slate-700">(-) Despesas Operacionais</span>
            <span className="font-bold text-rose-600">R$ {summary.totalExpense.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
          </div>

          <div className="flex justify-between items-center py-3 bg-indigo-50 px-4 rounded-xl">
            <span className="font-bold text-indigo-900">(=) Resultado Operacional (EBITDA)</span>
            <span className="font-black text-indigo-900">R$ {summary.netResult.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
          </div>

          <div className="space-y-2 mt-4 px-4">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Obrigações e Reservas</p>
            {summary.provisions.map((p, i) => (
              <div key={i} className="flex justify-between items-center text-sm">
                <span className="text-slate-500">(-) {p.name}</span>
                <span className="text-slate-700 font-medium">R$ {p.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
              </div>
            ))}
          </div>

          <div className="flex justify-between items-center py-4 bg-slate-900 text-white px-6 rounded-2xl mt-6 shadow-xl shadow-slate-200">
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Resultado Líquido Disponível</p>
              <p className="text-2xl font-black">R$ {summary.liquidResult.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
            </div>
            <div className="text-right">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Margem Líquida</p>
              <p className="text-xl font-bold text-emerald-400">
                {summary.totalIncome > 0 ? ((summary.liquidResult / summary.totalIncome) * 100).toFixed(1) : 0}%
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Grid for small reports */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <ReportCard 
          title="Próximo Mês (Estimado)" 
          description="Projeção linear baseada no volume atual."
          value={summary.liquidResult}
          icon={<TrendingUp className="text-emerald-500" />}
        />
        <ReportCard 
          title="Ticket Médio" 
          description="Valor médio por atendimento registrado."
          value={ticketMedio}
          icon={<DollarSign className="text-indigo-500" />}
        />
        <ReportCard 
          title="Inadimplência" 
          description="Contas marcadas como atrasadas no período."
          value={inadimplencia}
          icon={<TrendingDown className="text-rose-500" />}
        />
        <ReportCard 
          title="Peso Despesas Fixas" 
          description="Porcentagem de custos fixos vs variáveis."
          value={fixasVariaveisPerc}
          unit="%"
          icon={<PieChart className="text-amber-500" />}
        />
      </div>
    </div>
  );
};

const ReportCard: React.FC<{ title: string; description: string; value: number; unit?: string; icon: React.ReactNode }> = ({ title, description, value, unit = 'R$', icon }) => (
  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-start gap-4">
    <div className="p-3 bg-slate-50 rounded-xl">
      {icon}
    </div>
    <div>
      <h4 className="font-bold text-slate-800">{title}</h4>
      <p className="text-xs text-slate-500 mb-3">{description}</p>
      <p className="text-2xl font-black text-slate-900">
        {unit === 'R$' ? `R$ ${value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` : `${value.toFixed(1)}${unit}`}
      </p>
    </div>
  </div>
);
