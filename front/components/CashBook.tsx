
import React, { useState } from 'react';
import { Transaction, TransactionType, TransactionStatus, ReceiptStatus, PaymentMethod } from '../types';
import { 
  Plus, 
  Search, 
  Filter, 
  Download, 
  MoreVertical, 
  CheckCircle2, 
  Clock, 
  Upload, 
  Edit3, 
  Trash2, 
  Repeat,
  X,
  FileText,
  User as UserIcon,
  Users,
  CreditCard
} from 'lucide-react';
import { ImportModal } from './ImportModal';
import { CATEGORIES } from '../constants';

interface CashBookProps {
  transactions: Transaction[];
  onAdd: (t: Transaction) => void;
  onUpdate: (t: Transaction) => void;
  onDelete: (id: string) => void;
  onRepeat: (id: string) => void;
  onImport: (newTransactions: Transaction[]) => void;
}

export const CashBook: React.FC<CashBookProps> = ({ transactions, onAdd, onUpdate, onDelete, onRepeat, onImport }) => {
  const [filter, setFilter] = useState('');
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isTransactionModalOpen, setIsTransactionModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  const filteredTransactions = transactions.filter(t => 
    t.description.toLowerCase().includes(filter.toLowerCase()) ||
    t.category.toLowerCase().includes(filter.toLowerCase()) ||
    t.payerName?.toLowerCase().includes(filter.toLowerCase()) ||
    t.beneficiaryName?.toLowerCase().includes(filter.toLowerCase())
  );

  const handleOpenAddModal = () => {
    setEditingTransaction(null);
    setIsTransactionModalOpen(true);
  };

  const handleOpenEditModal = (t: Transaction) => {
    setEditingTransaction(t);
    setIsTransactionModalOpen(true);
  };

  const handleSaveTransaction = (formData: any) => {
    if (editingTransaction) {
      onUpdate({ ...editingTransaction, ...formData });
    } else {
      const newT: Transaction = {
        id: `t-${Date.now()}`,
        status: TransactionStatus.PAID,
        receiptStatus: formData.type === TransactionType.INCOME ? ReceiptStatus.PENDING : undefined,
        tags: [],
        ...formData
      };
      onAdd(newT);
    }
    setIsTransactionModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Livro Caixa</h2>
          <p className="text-sm text-slate-500 italic">Gestão completa de pagadores, pacientes e CPFs fiscais.</p>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setIsImportModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-indigo-600 bg-indigo-50 border border-indigo-100 rounded-lg hover:bg-indigo-100 transition-colors"
          >
            <Upload size={16} /> Importar Planilha
          </button>
          <button className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">
            <Download size={16} /> Exportar
          </button>
          <button 
            onClick={handleOpenAddModal}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200"
          >
            <Plus size={16} /> Novo Lançamento
          </button>
        </div>
      </div>

      {isImportModalOpen && <ImportModal onClose={() => setIsImportModalOpen(false)} onImport={onImport} />}
      {isTransactionModalOpen && <TransactionModal onClose={() => setIsTransactionModalOpen(false)} onSave={handleSaveTransaction} initialData={editingTransaction} />}

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden min-h-[400px]">
        <div className="p-4 border-b border-slate-100 flex flex-col md:flex-row md:items-center gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Buscar por nome, CPF ou serviço..."
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 transition-all"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Data</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Serviço / Meio</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Pessoas & CPFs</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest text-right">Valor</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Status / Recibo</th>
                <th className="px-6 py-4"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredTransactions.length === 0 ? (
                <tr><td colSpan={6} className="px-6 py-12 text-center text-slate-400 italic">Nenhuma transação encontrada.</td></tr>
              ) : (
                filteredTransactions.map(t => (
                  <tr key={t.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-6 py-4 text-sm text-slate-600 whitespace-nowrap">
                      {new Date(t.date + 'T00:00:00').toLocaleDateString('pt-BR')}
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm font-bold text-slate-800 leading-tight">{t.description}</p>
                      <div className="flex items-center gap-1.5 mt-1">
                        <span className="text-[9px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-black uppercase tracking-tighter border border-slate-200">{t.method}</span>
                        <span className="text-[9px] bg-indigo-50 text-indigo-600 px-1.5 py-0.5 rounded font-bold uppercase tracking-tighter border border-indigo-100">{t.category}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col space-y-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <UserIcon size={12} className="text-slate-400" />
                            <p className="text-[11px] font-bold text-slate-700 leading-tight">{t.payerName}</p>
                          </div>
                          {t.payerCpf && (
                             <div className="flex items-center gap-1.5 ml-5 mt-0.5">
                               <CreditCard size={10} className="text-slate-300" />
                               <p className="text-[10px] text-slate-400 font-mono tracking-tighter">{t.payerCpf}</p>
                             </div>
                          )}
                        </div>
                        
                        {(t.payerName !== t.beneficiaryName || (t.beneficiaryCpf && t.beneficiaryCpf !== t.payerCpf)) && (
                          <div className="pt-1 border-t border-slate-100">
                            <div className="flex items-center gap-2">
                              <Users size={12} className="text-indigo-400" />
                              <p className="text-[11px] text-indigo-700 font-black leading-tight">{t.beneficiaryName}</p>
                            </div>
                            {t.beneficiaryCpf && (
                               <div className="flex items-center gap-1.5 ml-5 mt-0.5">
                                 <CreditCard size={10} className="text-indigo-300" />
                                 <p className="text-[10px] text-indigo-400 font-mono tracking-tighter">{t.beneficiaryCpf}</p>
                               </div>
                            )}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className={`px-6 py-4 text-sm font-black text-right whitespace-nowrap ${t.type === TransactionType.INCOME ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {t.type === TransactionType.INCOME ? '+' : '-'} R$ {t.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex flex-col gap-1.5">
                        {t.status === TransactionStatus.PAID ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase bg-emerald-100 text-emerald-800 border border-emerald-200 w-fit"><CheckCircle2 size={10} /> Pago</span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase bg-amber-100 text-amber-800 border border-amber-200 w-fit"><Clock size={10} /> Pendente</span>
                        )}
                        {t.type === TransactionType.INCOME && (
                          t.receiptStatus === ReceiptStatus.ISSUED ? (
                            <span className="text-[9px] text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100 w-fit">Recibo Emitido</span>
                          ) : (
                            <button className="text-[9px] text-indigo-600 font-bold hover:underline w-fit" onClick={() => onUpdate({ ...t, receiptStatus: ReceiptStatus.ISSUED })}>Emitir Recibo</button>
                          )
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => handleOpenEditModal(t)} className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg" title="Editar"><Edit3 size={16} /></button>
                        <button onClick={() => onRepeat(t.id)} className="p-1.5 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg" title="Repetir"><Repeat size={16} /></button>
                        <button onClick={() => onDelete(t.id)} className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg" title="Excluir"><Trash2 size={16} /></button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

interface TransactionModalProps {
  onClose: () => void;
  onSave: (data: any) => void;
  initialData: Transaction | null;
}

const TransactionModal: React.FC<TransactionModalProps> = ({ onClose, onSave, initialData }) => {
  const [formData, setFormData] = useState({
    date: initialData?.date || new Date().toISOString().split('T')[0],
    description: initialData?.description || 'Psicoterapia Individual',
    payerName: initialData?.payerName || '',
    beneficiaryName: initialData?.beneficiaryName || '',
    amount: initialData?.amount || 0,
    type: initialData?.type || TransactionType.INCOME,
    category: initialData?.category || CATEGORIES.INCOME[0],
    method: initialData?.method || PaymentMethod.PIX,
    payerCpf: initialData?.payerCpf || '',
    beneficiaryCpf: initialData?.beneficiaryCpf || '',
    observation: initialData?.observation || '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-xl overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <h3 className="text-xl font-bold text-slate-800">{initialData ? 'Editar Lançamento' : 'Novo Lançamento'}</h3>
          <button onClick={onClose} className="p-2 hover:bg-white rounded-full text-slate-400 shadow-sm transition-colors"><X size={20} /></button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto max-h-[80vh]">
          <div className="flex p-1 bg-slate-100 rounded-xl">
            <button type="button" onClick={() => setFormData({ ...formData, type: TransactionType.INCOME, description: 'Psicoterapia Individual' })} className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${formData.type === TransactionType.INCOME ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500'}`}>Receita</button>
            <button type="button" onClick={() => setFormData({ ...formData, type: TransactionType.EXPENSE, description: 'Despesa' })} className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${formData.type === TransactionType.EXPENSE ? 'bg-white text-rose-600 shadow-sm' : 'text-slate-500'}`}>Despesa</button>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Serviço / Item</label>
              <input type="text" required className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold focus:ring-2 focus:ring-indigo-500" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} />
            </div>

            <div className="col-span-1">
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Pagador</label>
              <input type="text" required placeholder="Nome de quem pagou" className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500" value={formData.payerName} onChange={(e) => setFormData({ ...formData, payerName: e.target.value })} />
            </div>
            
            <div className="col-span-1">
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">CPF do Pagador</label>
              <input type="text" className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono focus:ring-2 focus:ring-indigo-500" value={formData.payerCpf} onChange={(e) => setFormData({ ...formData, payerCpf: e.target.value })} />
            </div>

            <div className="col-span-1">
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Paciente (Beneficiário)</label>
              <input type="text" required placeholder="Nome do paciente" className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500" value={formData.beneficiaryName} onChange={(e) => setFormData({ ...formData, beneficiaryName: e.target.value })} />
            </div>

            <div className="col-span-1">
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">CPF do Paciente</label>
              <input type="text" className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono focus:ring-2 focus:ring-indigo-500" value={formData.beneficiaryCpf} onChange={(e) => setFormData({ ...formData, beneficiaryCpf: e.target.value })} />
            </div>

            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Valor (R$)</label>
              <input type="number" step="0.01" required className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-black text-indigo-600 focus:ring-2 focus:ring-indigo-500" value={formData.amount} onChange={(e) => setFormData({ ...formData, amount: parseFloat(e.target.value) })} />
            </div>

            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Data</label>
              <input type="date" required className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500" value={formData.date} onChange={(e) => setFormData({ ...formData, date: e.target.value })} />
            </div>

            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Categoria</label>
              <select className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold focus:ring-2 focus:ring-indigo-500" value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })}>
                {(formData.type === TransactionType.INCOME ? CATEGORIES.INCOME : CATEGORIES.EXPENSE).map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Meio</label>
              <select className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold focus:ring-2 focus:ring-indigo-500" value={formData.method} onChange={(e) => setFormData({ ...formData, method: e.target.value as PaymentMethod })}>
                {Object.values(PaymentMethod).map(m => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
            
            <div className="col-span-2">
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Observações</label>
              <textarea className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500" rows={2} value={formData.observation} onChange={(e) => setFormData({ ...formData, observation: e.target.value })} />
            </div>
          </div>

          <button type="submit" className="w-full py-3 bg-indigo-600 text-white font-black rounded-2xl shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all">Salvar Lançamento</button>
        </form>
      </div>
    </div>
  );
};
