
import React, { useState } from 'react';
import { X, Upload, Clipboard, CheckCircle2, AlertCircle } from 'lucide-react';
import { Transaction, TransactionType, TransactionStatus, PaymentMethod, ReceiptStatus } from '../types';

interface ImportModalProps {
  onClose: () => void;
  onImport: (transactions: Transaction[]) => void;
}

export const ImportModal: React.FC<ImportModalProps> = ({ onClose, onImport }) => {
  const [data, setData] = useState('');
  const [preview, setPreview] = useState<Partial<Transaction>[]>([]);
  const [errorCount, setErrorCount] = useState(0);

  const parseCurrency = (val: string) => {
    if (!val || val.trim() === '' || val === '-') return 0;
    
    // Remove R$, $, espaços
    let clean = val.replace(/R\$/g, '').replace(/\$/g, '').replace(/\s/g, '').trim();
    
    // Tratamento para formato brasileiro (1.234,56) ou americano (1234.56)
    if (clean.includes(',') && clean.includes('.')) {
      // Formato 1.234,56
      clean = clean.replace(/\./g, '').replace(',', '.');
    } else if (clean.includes(',')) {
      // Formato 1234,56
      clean = clean.replace(',', '.');
    }
    
    const result = parseFloat(clean);
    return isNaN(result) ? 0 : result;
  };

  const parseDate = (val: string) => {
    if (!val) return '';
    const sanitized = val.trim().replace(/\/\//g, '/');
    const parts = sanitized.split('/');
    if (parts.length !== 3) return '';
    
    let day = parts[0].padStart(2, '0');
    let month = parts[1].padStart(2, '0');
    let year = parts[2];
    if (year.length === 2) year = '20' + year;
    
    return `${year}-${month}-${day}`;
  };

  const extractBeneficiaryInfo = (observation: string, payerName: string, payerCpf: string) => {
    if (!observation) return { name: payerName, cpf: payerCpf };
    
    // Procura por "Beneficiario: Nome CPF 000.000.000-00"
    const regex = /(?:Beneficiario|Beneficiário|Paciente):\s*([^C\d\n\r,]+)(?:\s*CPF\s*([\d\.\-]+))?/i;
    const match = observation.match(regex);
    
    if (match) {
      return {
        name: match[1]?.trim() || payerName,
        cpf: match[2]?.trim() || payerCpf
      };
    }
    
    return { name: payerName, cpf: payerCpf };
  };

  const handleProcess = () => {
    const lines = data.split('\n').filter(l => l.trim() !== '');
    const newTransactions: Transaction[] = [];
    let errors = 0;

    lines.forEach((line, index) => {
      const cols = line.split('\t');
      
      // Cabeçalho ou linha inválida
      if (cols.length < 3 || cols[0].toLowerCase().includes('data')) {
        errors++;
        return;
      }

      const dateStr = cols[0];
      const date = parseDate(dateStr);
      if (!date) {
        errors++;
        return;
      }

      const format = cols[1]?.toLowerCase() || '';
      const payerName = cols[2]?.trim() || 'Desconhecido';
      const payerCpf = cols[3]?.trim() || '';
      
      // VALORES: Entrada (Col 4), Saída (Col 6)
      const incomeVal = parseCurrency(cols[4]);
      const expenseVal = cols[6] ? parseCurrency(cols[6]) : 0;
      
      const isIncome = incomeVal > 0 || format.includes('recebido');
      const amount = isIncome ? incomeVal : expenseVal;

      if (amount === 0) {
        errors++;
        return;
      }

      const observation = cols[8] || '';
      const { name: beneficiaryName, cpf: beneficiaryCpf } = extractBeneficiaryInfo(observation, payerName, payerCpf);

      // Categorização automática
      let category = isIncome ? 'Sessão Individual' : 'Outros';
      if (isIncome) {
        if (amount >= 360) category = 'Pacote Semanal';
        else if (amount >= 200) category = 'Sessão Individual';
        else if (amount <= 100) category = 'Sessão Mensal';
      }

      newTransactions.push({
        id: `import-${Date.now()}-${index}-${Math.random().toString(36).substr(2, 4)}`,
        date,
        description: isIncome ? 'Psicoterapia Individual' : `Despesa`,
        payerName: payerName,
        beneficiaryName: beneficiaryName,
        amount: amount,
        type: isIncome ? TransactionType.INCOME : TransactionType.EXPENSE,
        category: category,
        method: format.includes('pix') ? PaymentMethod.PIX : PaymentMethod.TRANSFER,
        status: TransactionStatus.PAID,
        receiptStatus: ReceiptStatus.PENDING,
        payerCpf: payerCpf,
        beneficiaryCpf: beneficiaryCpf,
        observation: observation,
        tags: isIncome ? ['Particular'] : []
      });
    });

    setPreview(newTransactions);
    setErrorCount(errors);
  };

  const handleConfirm = () => {
    onImport(preview as Transaction[]);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center">
          <div>
            <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
              <Upload size={24} className="text-indigo-600" /> Importador Inteligente v3
            </h3>
            <p className="text-sm text-slate-500">Extração completa de CPFs do Pagador e Beneficiário.</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full text-slate-400 transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {!preview.length ? (
            <div className="space-y-4">
              <div className="bg-indigo-50 border border-indigo-100 p-4 rounded-2xl flex gap-3 text-sm text-indigo-800">
                <AlertCircle className="text-indigo-600 shrink-0" size={20} />
                <div>
                  <p className="font-bold">Dados detectados:</p>
                  <ul className="list-disc list-inside text-xs mt-1 space-y-1">
                    <li>Extração de <strong>Nome e CPF</strong> do Paciente nas observações.</li>
                    <li>Sincronização de <strong>CPF do Pagador</strong> via coluna dedicada.</li>
                  </ul>
                </div>
              </div>
              <textarea
                className="w-full h-64 p-4 bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl text-xs font-mono focus:ring-2 focus:ring-indigo-500 outline-none"
                placeholder="Cole as colunas da planilha aqui..."
                value={data}
                onChange={(e) => setData(e.target.value)}
              />
              <button
                onClick={handleProcess}
                disabled={!data.trim()}
                className="w-full py-4 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition-all"
              >
                Analisar Dados da Planilha
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <h4 className="font-bold text-slate-800 flex items-center gap-2">
                    <CheckCircle2 size={18} className="text-emerald-500" /> {preview.length} Lançamentos Válidos
                  </h4>
                  {errorCount > 0 && <span className="text-[10px] bg-amber-50 text-amber-600 px-2 py-1 rounded font-bold">{errorCount} linhas ignoradas</span>}
                </div>
                <button onClick={() => setPreview([])} className="text-sm text-indigo-600 font-semibold hover:underline">Reiniciar Importação</button>
              </div>
              
              <div className="border border-slate-200 rounded-2xl overflow-hidden shadow-sm overflow-x-auto">
                <table className="w-full text-left text-[10px]">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="px-4 py-3 font-bold text-slate-500 uppercase">Data</th>
                      <th className="px-4 py-3 font-bold text-slate-500 uppercase">Pagador / CPF</th>
                      <th className="px-4 py-3 font-bold text-indigo-600 uppercase">Paciente / CPF</th>
                      <th className="px-4 py-3 font-bold text-slate-500 uppercase">Categoria</th>
                      <th className="px-4 py-3 font-bold text-slate-500 uppercase text-right">Valor</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {preview.map((t, i) => (
                      <tr key={i} className="hover:bg-slate-50 transition-colors">
                        <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{t.date}</td>
                        <td className="px-4 py-3">
                          <p className="font-medium text-slate-800">{t.payerName}</p>
                          <p className="text-slate-400 font-mono text-[9px]">{t.payerCpf}</p>
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-black text-indigo-600">{t.beneficiaryName}</p>
                          <p className="text-indigo-400 font-mono text-[9px]">{t.beneficiaryCpf}</p>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span className="bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded text-[9px] font-bold border border-slate-200 uppercase">{t.category}</span>
                        </td>
                        <td className={`px-4 py-3 text-right font-black whitespace-nowrap ${t.type === TransactionType.INCOME ? 'text-emerald-600' : 'text-rose-600'}`}>
                          R$ {t.amount?.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        <div className="p-6 border-t border-slate-100 bg-slate-50 flex justify-end gap-3">
          <button onClick={onClose} className="px-6 py-2 text-sm font-bold text-slate-600 hover:bg-slate-200 rounded-xl transition-colors">Cancelar</button>
          <button
            onClick={handleConfirm}
            disabled={!preview.length}
            className="px-8 py-2 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition-all"
          >
            Gravar Dados Permanentemente
          </button>
        </div>
      </div>
    </div>
  );
};
