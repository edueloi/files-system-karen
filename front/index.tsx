
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { CashBook } from './components/CashBook';
import { Reports } from './components/Reports';
import { BIAnalysis } from './components/BIAnalysis';
import { DEFAULT_PROVISION_RULES } from './constants';
import { Transaction, TransactionType } from './types';
import { 
  Bell, 
  User, 
  Search, 
  Settings, 
  ChevronDown, 
  LogOut, 
  UserCircle, 
  FileText, 
  Layout, 
  ExternalLink,
  RefreshCcw
} from 'lucide-react';
// import { getFinancialAdvisorInsight } from './services/gemini';

const STORAGE_KEY = 'psicogestao_transactions_v2';
const API_BASE_URL = 'http://localhost:3000'; // ajuste conforme porta do back

const App = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [aiInsight, setAiInsight] = useState<string | null>(null);
  const [loadingInsight, setLoadingInsight] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  // Carregar transações do back-end
  useEffect(() => {
    fetch(`${API_BASE_URL}/transactions`)
      .then(res => res.json())
      .then(data => setTransactions(data))
      .catch(err => console.error('Erro ao buscar transações:', err));
  }, []);

  // Fechar menu ao clicar fora
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const summary = useMemo(() => {
    const income = transactions
      .filter(t => t.type === TransactionType.INCOME)
      .reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);
    
    const expense = transactions
      .filter(t => t.type === TransactionType.EXPENSE)
      .reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);
    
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

  // Removido fetchInsight (Gemini)

  const handleImport = async (newTransactions: Transaction[]) => {
    // Envia para o back-end
    try {
      const res = await fetch(`${API_BASE_URL}/transactions/import`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transactions: newTransactions })
      });
      if (res.ok) {
        // Recarrega transações
        const updated = await fetch(`${API_BASE_URL}/transactions`).then(r => r.json());
        setTransactions(updated);
        setActiveTab('dashboard');
      }
    } catch (err) {
      console.error('Erro ao importar transações:', err);
    }
  };

  const handleAddTransaction = async (t: Transaction) => {
    try {
      const res = await fetch(`${API_BASE_URL}/transactions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(t)
      });
      if (res.ok) {
        const updated = await fetch(`${API_BASE_URL}/transactions`).then(r => r.json());
        setTransactions(updated);
      }
    } catch (err) {
      console.error('Erro ao adicionar transação:', err);
    }
  };

  const handleUpdateTransaction = async (updated: Transaction) => {
    try {
      const res = await fetch(`${API_BASE_URL}/transactions/${updated.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated)
      });
      if (res.ok) {
        const refreshed = await fetch(`${API_BASE_URL}/transactions`).then(r => r.json());
        setTransactions(refreshed);
      }
    } catch (err) {
      console.error('Erro ao atualizar transação:', err);
    }
  };

  const handleDeleteTransaction = async (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir este lançamento?')) {
      try {
        const res = await fetch(`${API_BASE_URL}/transactions/${id}`, {
          method: 'DELETE'
        });
        if (res.ok) {
          const refreshed = await fetch(`${API_BASE_URL}/transactions`).then(r => r.json());
          setTransactions(refreshed);
        }
      } catch (err) {
        console.error('Erro ao deletar transação:', err);
      }
    }
  };

  const handleRepeatTransaction = async (id: string) => {
    try {
      const res = await fetch(`${API_BASE_URL}/transactions/${id}/repeat`, {
        method: 'POST'
      });
      if (res.ok) {
        const refreshed = await fetch(`${API_BASE_URL}/transactions`).then(r => r.json());
        setTransactions(refreshed);
        alert('Lançamento repetido para o próximo mês!');
      }
    } catch (err) {
      console.error('Erro ao repetir transação:', err);
    }
  };

  // Removido useEffect Gemini

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Header */}
        <header className="h-16 border-b border-slate-200 bg-white flex items-center justify-between px-8 shrink-0 relative z-40">
          <div className="flex items-center gap-4 flex-1">
            <div className="relative w-96 max-w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                type="text" 
                placeholder="Pesquisar..." 
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <button className="relative p-2 text-slate-500 hover:bg-slate-100 rounded-full transition-colors">
              <Bell size={20} />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full border-2 border-white"></span>
            </button>
            
            <div className="relative" ref={profileRef}>
              <button 
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                className="flex items-center gap-3 pl-2 py-1.5 pr-2 rounded-xl hover:bg-slate-50 transition-colors group"
              >
                <div className="text-right hidden sm:block">
                  <p className="text-sm font-semibold text-slate-800">Psicóloga Karen Gomes</p>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">CRP 06/172315</p>
                </div>
                <div className="w-10 h-10 rounded-full bg-indigo-100 border border-indigo-200 flex items-center justify-center text-indigo-700 font-bold overflow-hidden shadow-inner">
                  <User size={24} />
                </div>
                <ChevronDown size={16} className={`text-slate-400 transition-transform ${isProfileOpen ? 'rotate-180' : ''}`} />
              </button>

              {isProfileOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-2xl border border-slate-200 py-2 overflow-hidden animate-in fade-in zoom-in duration-150 origin-top-right">
                  <div className="px-4 py-3 border-b border-slate-100 bg-slate-50/50">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Perfil Profissional</p>
                    <p className="text-sm font-bold text-slate-900">Karen Lais da Silva Gomes</p>
                  </div>
                  
                  <div className="py-1">
                    <button 
                      onClick={() => {
                        if(window.confirm('Isso apagará TODOS os dados salvos localmente. Deseja continuar?')) {
                          localStorage.removeItem(STORAGE_KEY);
                          setTransactions([]);
                          setIsProfileOpen(false);
                        }
                      }}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-rose-600 font-semibold hover:bg-rose-50 transition-colors"
                    >
                      <RefreshCcw size={18} />
                      Resetar Banco de Dados
                    </button>
                  </div>

                  <div className="pt-1 mt-1 border-t border-slate-100">
                    <button 
                      onClick={() => window.location.reload()}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                    >
                      <LogOut size={18} />
                      Sair / Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-y-auto p-8">
          {activeTab === 'dashboard' && <Dashboard transactions={transactions} />}
          {activeTab === 'cashbook' && (
            <CashBook 
              transactions={transactions} 
              onAdd={handleAddTransaction} 
              onUpdate={handleUpdateTransaction}
              onDelete={handleDeleteTransaction}
              onRepeat={handleRepeatTransaction}
              onImport={handleImport} 
            />
          )}
          {activeTab === 'reports' && <Reports transactions={transactions} summary={summary} />}
          {activeTab === 'bi' && <BIAnalysis summary={summary} transactions={transactions} aiInsight={null} loadingInsight={false} onRefreshInsight={() => {}} />}
          {activeTab === 'provisions' && (
            <div className="max-w-4xl mx-auto py-12 text-center">
              <Settings size={48} className="mx-auto text-slate-300 mb-4" />
              <h2 className="text-xl font-bold text-slate-800">Módulo Fiscal</h2>
              <p className="text-slate-500">Configuração de alíquotas automáticas em breve.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

const root = createRoot(document.getElementById('root')!);
root.render(<App />);
