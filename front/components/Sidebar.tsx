
import React from 'react';
import { 
  LayoutDashboard, 
  BookOpen, 
  PieChart, 
  Settings, 
  HelpCircle,
  FileText,
  Calculator,
  Bell,
  LogOut,
  BrainCircuit,
  Calendar
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'cashbook', label: 'Livro Caixa', icon: BookOpen },
    { id: 'reports', label: 'Relatórios & DRE', icon: FileText },
    { id: 'bi', label: 'Centro de Análise', icon: BrainCircuit },
    { id: 'provisions', label: 'Fisco & Tributos', icon: Calculator },
  ];

  const secondaryItems = [
    { id: 'settings', label: 'Configurações', icon: Settings },
    { id: 'help', label: 'Ajuda', icon: HelpCircle },
  ];

  return (
    <aside className="w-64 bg-white border-r border-slate-200 h-screen sticky top-0 flex flex-col shrink-0">
      <div className="p-6 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-indigo-200">
            P
          </div>
          <div>
            <h1 className="font-bold text-slate-900 leading-tight">PsicoGestão</h1>
            <span className="text-[10px] text-slate-400 font-medium uppercase tracking-widest">Financeiro & Fiscal</span>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        <p className="px-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Menu Principal</p>
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
              activeTab === item.id 
              ? 'bg-indigo-50 text-indigo-700 font-semibold' 
              : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <item.icon size={20} className={activeTab === item.id ? 'text-indigo-600' : 'text-slate-400 group-hover:text-slate-600'} />
            <span className="text-sm">{item.label}</span>
          </button>
        ))}

        <div className="pt-6">
          <p className="px-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Sistema</p>
          {secondaryItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
                activeTab === item.id 
                ? 'bg-indigo-50 text-indigo-700 font-semibold' 
                : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <item.icon size={20} className={activeTab === item.id ? 'text-indigo-600' : 'text-slate-400 group-hover:text-slate-600'} />
              <span className="text-sm">{item.label}</span>
            </button>
          ))}
        </div>
      </nav>

      <div className="p-4 border-t border-slate-100">
        <div className="bg-slate-50 p-4 rounded-2xl">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center">
              <Calendar size={16} className="text-emerald-600" />
            </div>
            <div className="text-xs">
              <p className="font-bold text-slate-700">Fechamento Mensal</p>
              <p className="text-slate-500">Faltam 5 dias</p>
            </div>
          </div>
          <div className="w-full bg-slate-200 rounded-full h-1.5">
            <div className="bg-emerald-500 h-1.5 rounded-full" style={{ width: '80%' }}></div>
          </div>
        </div>
        <button className="w-full flex items-center gap-3 px-4 py-3 mt-2 text-rose-600 font-medium text-sm hover:bg-rose-50 rounded-xl transition-colors">
          <LogOut size={20} />
          Sair do Sistema
        </button>
      </div>
    </aside>
  );
};
