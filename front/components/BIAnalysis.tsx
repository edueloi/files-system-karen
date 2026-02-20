
import React, { useMemo } from 'react';
import { FinancialSummary, Transaction, TransactionType } from '../types';
import { BrainCircuit, Sparkles, RefreshCw, BarChart3, LineChart, Target, Compass, Inbox } from 'lucide-react';

interface BIAnalysisProps {
  summary: FinancialSummary;
  transactions: Transaction[];
  aiInsight?: string | null;
  loadingInsight?: boolean;
  onRefreshInsight?: () => void;
}

export const BIAnalysis: React.FC<BIAnalysisProps> = ({ summary, transactions, aiInsight, loadingInsight, onRefreshInsight }) => {
  const marginPercentage = useMemo(() => {
    if (summary.totalIncome === 0) return 0;
    return (summary.liquidResult / summary.totalIncome) * 100;
  }, [summary]);

  const topCategory = useMemo(() => {
    const map: Record<string, number> = {};
    transactions.filter(t => t.type === TransactionType.INCOME).forEach(t => {
      map[t.category] = (map[t.category] || 0) + t.amount;
    });
    const sorted = Object.entries(map).sort((a, b) => b[1] - a[1]);
    return sorted.length > 0 ? sorted[0][0] : 'Nenhum';
  }, [transactions]);

  if (transactions.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center py-20 text-center">
        <div className="w-20 h-20 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mb-6">
          <Inbox size={40} />
        </div>
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Sem dados para análise</h2>
        <p className="text-slate-500 max-w-md">
          A inteligência de negócios e o consultor de IA precisam de lançamentos no Livro Caixa para gerar insights reais.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div>
        <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          <BrainCircuit size={28} className="text-indigo-600" /> Centro de Análise BI
        </h2>
        <p className="text-slate-500">Inteligência de dados para o crescimento do seu consultório.</p>
      </div>

      <div className="relative group">
        <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-3xl blur opacity-25 group-hover:opacity-40 transition duration-1000 group-hover:duration-200"></div>
        <div className="relative bg-white p-8 rounded-3xl border border-slate-200 shadow-lg">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-indigo-600 text-white rounded-2xl shadow-indigo-200 shadow-lg">
                <Sparkles size={24} />
              </div>
              <div>
                <h3 className="font-bold text-xl text-slate-900">Consultor IA: PsicoInsight</h3>
                <p className="text-xs font-medium text-slate-400 uppercase tracking-widest">Powered by Gemini 3 Flash</p>
              </div>
            </div>
              {/* Botão de insight removido */}
          </div>

          <div className="prose prose-slate max-w-none">
            {/* Insight da IA removido */}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <AnalysisCard 
          icon={<Compass size={20} className="text-emerald-600" />}
          title="Eficiência Financeira"
          description={`Seu consultório está retendo ${marginPercentage.toFixed(1)}% da receita bruta após todas as obrigações e provisões.`}
          tag={marginPercentage > 30 ? "Alta" : "Regular"}
          tagColor={marginPercentage > 30 ? "emerald" : "amber"}
        />
        <AnalysisCard 
          icon={<Target size={20} className="text-indigo-600" />}
          title="Principal Serviço"
          description={`A categoria "${topCategory}" é a sua maior fonte de renda atual no período analisado.`}
          tag="Foco"
          tagColor="indigo"
        />
        <AnalysisCard 
          icon={<LineChart size={20} className="text-amber-600" />}
          title="Projeção de Sobra"
          description={`Baseado no saldo atual, você tem R$ ${summary.liquidResult.toLocaleString('pt-BR')} para reinvestir ou retirada.`}
          tag="Status"
          tagColor="amber"
        />
      </div>

      <div className="bg-slate-900 rounded-3xl p-8 text-white overflow-hidden relative">
        <div className="relative z-10">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-xl font-bold flex items-center gap-2">
                <BarChart3 size={24} className="text-indigo-400" /> BI Customizado
              </h3>
              <p className="text-slate-400 text-sm">Monte suas próprias métricas cruzando dados de tags e categorias.</p>
            </div>
            <button className="px-6 py-3 bg-indigo-600 text-white rounded-xl font-bold text-sm shadow-xl shadow-indigo-900/40 hover:bg-indigo-500 transition-all">
              Novo Filtro BI
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 opacity-50 select-none pointer-events-none">
            <div className="p-4 border border-slate-800 rounded-2xl flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-indigo-400"></div>
              <span className="text-sm font-medium">Métrica: Receita</span>
            </div>
            <div className="p-4 border border-slate-800 rounded-2xl flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-emerald-400"></div>
              <span className="text-sm font-medium">Agrupar: Tags</span>
            </div>
            <div className="p-4 border border-slate-800 rounded-2xl flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-amber-400"></div>
              <span className="text-sm font-medium">Filtro: Liquidado</span>
            </div>
            <div className="p-4 border border-slate-800 rounded-2xl flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-rose-400"></div>
              <span className="text-sm font-medium">Formato: Pizza</span>
            </div>
          </div>
          
          <div className="mt-8 py-10 text-center border-2 border-dashed border-slate-800 rounded-2xl">
            <p className="text-slate-500 font-medium italic">Construtor de BI avançado em desenvolvimento</p>
          </div>
        </div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600/10 rounded-full blur-3xl -mr-32 -mt-32"></div>
      </div>
    </div>
  );
};

const AnalysisCard: React.FC<{ icon: React.ReactNode; title: string; description: string; tag: string; tagColor: string }> = ({ icon, title, description, tag, tagColor }) => (
  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col h-full">
    <div className="flex items-center justify-between mb-4">
      <div className="p-2 bg-slate-50 rounded-lg">
        {icon}
      </div>
      <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded bg-${tagColor}-100 text-${tagColor}-700`}>
        {tag}
      </span>
    </div>
    <h4 className="font-bold text-slate-800 mb-2">{title}</h4>
    <p className="text-sm text-slate-500 leading-relaxed flex-1">{description}</p>
  </div>
);
