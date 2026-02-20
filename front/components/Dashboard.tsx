
import React, { useMemo } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  LineChart, Line, PieChart, Pie, Cell, Legend 
} from 'recharts';
import { 
  TrendingUp, TrendingDown, Wallet, Receipt, 
  Calendar, CheckCircle, AlertCircle, ArrowUpRight, Upload
} from 'lucide-react';
import { Transaction, TransactionType, FinancialSummary, ReceiptStatus } from '../types';
import { DEFAULT_PROVISION_RULES } from '../constants';

interface DashboardProps {
  transactions: Transaction[];
}

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

export const Dashboard: React.FC<DashboardProps> = ({ transactions }) => {
  const currentDateLabel = useMemo(() => {
    const date = new Date();
    return date.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  }, []);

  const summary = useMemo(() => {
    const income = transactions
      .filter(t => t.type === TransactionType.INCOME)
      .reduce((acc, curr) => acc + curr.amount, 0);
    
    const expense = transactions
      .filter(t => t.type === TransactionType.EXPENSE)
      .reduce((acc, curr) => acc + curr.amount, 0);
    
    const net = income - expense;
    
    const provisions = DEFAULT_PROVISION_RULES.map(rule => {
      const base = rule.base === 'GROSS' ? income : Math.max(0, net);
      return {
        name: rule.name,
        amount: base * (rule.percentage / 100)
      };
    });
    
    const totalProvisions = provisions.reduce((acc, p) => acc + p.amount, 0);
    
    return {
      totalIncome: income,
      totalExpense: expense,
      netResult: net,
      provisions,
      liquidResult: net - totalProvisions
    };
  }, [transactions]);

  const pendingReceipts = transactions.filter(t => t.type === TransactionType.INCOME && t.receiptStatus === ReceiptStatus.PENDING).length;

  const categoryData = useMemo(() => {
    const map: Record<string, number> = {};
    transactions.filter(t => t.type === TransactionType.INCOME).forEach(t => {
      map[t.category] = (map[t.category] || 0) + t.amount;
    });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [transactions]);

  const methodData = useMemo(() => {
    const map: Record<string, number> = {};
    transactions.filter(t => t.type === TransactionType.INCOME).forEach(t => {
      map[t.method] = (map[t.method] || 0) + t.amount;
    });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [transactions]);

  if (transactions.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center py-20 text-center">
        <div className="w-20 h-20 bg-indigo-50 text-indigo-400 rounded-full flex items-center justify-center mb-6">
          <Upload size={40} />
        </div>
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Seu Dashboard está vazio</h2>
        <p className="text-slate-500 max-w-md mb-8">
          Vá para a aba <strong>Livro Caixa</strong> e use o botão <strong>Importar Planilha</strong> para carregar seus dados e visualizar as análises financeiras.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-800">Visão Executiva</h2>
        <div className="text-sm text-slate-500 bg-white px-3 py-1 rounded-full border border-slate-200 shadow-sm flex items-center gap-2 capitalize">
          <Calendar size={14} /> {currentDateLabel}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard 
          title="Receita" 
          value={summary.totalIncome} 
          icon={<TrendingUp className="text-emerald-500" />}
          trend="Atual"
          color="emerald"
        />
        <KpiCard 
          title="Despesas" 
          value={summary.totalExpense} 
          icon={<TrendingDown className="text-rose-500" />}
          trend="Atual"
          color="rose"
        />
        <KpiCard 
          title="Obrigações" 
          value={summary.provisions.reduce((a,b) => a+b.amount, 0)} 
          icon={<Wallet className="text-amber-500" />}
          subtitle="Estimativa Fiscal"
          color="amber"
        />
        <KpiCard 
          title="Líquido Disponível" 
          value={summary.liquidResult} 
          icon={<CheckCircle className="text-indigo-500" />}
          trend="Final"
          color="indigo"
          isMain
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-semibold text-lg flex items-center gap-2">
              <TrendingUp size={20} className="text-indigo-600" /> Receita por Categoria
            </h3>
          </div>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis fontSize={10} tickLine={false} axisLine={false} tickFormatter={(v) => `R$${v}`} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                  formatter={(v: number) => `R$ ${v.toLocaleString('pt-BR')}`}
                />
                <Bar dataKey="value" fill="#6366f1" radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="space-y-6">
           <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
              <Receipt size={18} className="text-indigo-600" /> Receita Saúde
            </h3>
            <div className={`flex items-center justify-between p-4 rounded-xl border ${pendingReceipts > 0 ? 'bg-amber-50 border-amber-100' : 'bg-emerald-50 border-emerald-100'}`}>
              <div>
                <p className={`text-sm font-medium ${pendingReceipts > 0 ? 'text-amber-700' : 'text-emerald-700'}`}>Recibos Pendentes</p>
                <p className={`text-2xl font-bold ${pendingReceipts > 0 ? 'text-amber-900' : 'text-emerald-900'}`}>{pendingReceipts}</p>
              </div>
              {pendingReceipts > 0 ? <AlertCircle size={32} className="text-amber-500" /> : <CheckCircle size={32} className="text-emerald-500" />}
            </div>
            {pendingReceipts > 0 && (
              <button className="w-full mt-4 py-2 px-4 bg-indigo-600 text-white rounded-lg font-medium text-sm hover:bg-indigo-700 transition-colors">
                Emitir em Lote
              </button>
            )}
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <h3 className="font-semibold text-slate-800 mb-4">Meios de Recebimento</h3>
            <div className="h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={methodData}
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {methodData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v: number) => `R$ ${v.toLocaleString('pt-BR')}`} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <h3 className="font-semibold text-slate-800 mb-4">Provisões Detalhadas</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {summary.provisions.map((p, idx) => (
            <div key={idx} className="p-4 border border-slate-100 rounded-xl bg-slate-50">
              <p className="text-xs text-slate-500 uppercase tracking-wider font-bold">{p.name}</p>
              <p className="text-lg font-bold text-slate-800 mt-1">
                R$ {p.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const KpiCard: React.FC<{ 
  title: string; 
  value: number; 
  icon: React.ReactNode; 
  trend?: string; 
  subtitle?: string;
  isMain?: boolean;
  color: string;
}> = ({ title, value, icon, trend, subtitle, isMain, color }) => (
  <div className={`p-6 rounded-2xl border ${isMain ? 'bg-indigo-600 border-indigo-700 text-white' : 'bg-white border-slate-200 text-slate-800'} shadow-sm relative overflow-hidden`}>
    <div className="flex justify-between items-start mb-4">
      <div className={`p-3 rounded-xl ${isMain ? 'bg-white/20' : 'bg-slate-100'}`}>
        {icon}
      </div>
      {trend && (
        <span className={`text-[10px] font-bold px-2 py-1 rounded-full flex items-center gap-1 ${isMain ? 'bg-indigo-500/50 text-white' : 'bg-slate-100 text-slate-600'}`}>
          {trend}
        </span>
      )}
    </div>
    <div>
      <p className={`text-sm font-medium ${isMain ? 'text-indigo-100' : 'text-slate-500'}`}>{title}</p>
      <h4 className="text-xl font-bold mt-1">R$ {value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</h4>
      {subtitle && <p className="text-[10px] mt-2 text-slate-400">{subtitle}</p>}
    </div>
    {isMain && <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-white/5 rounded-full blur-2xl" />}
  </div>
);
