// Serviço central para consumir API do back-end

const API_BASE_URL = 'http://localhost:3000'; // ajuste conforme porta do back

export async function getTransactions() {
  const res = await fetch(`${API_BASE_URL}/transactions`);
  if (!res.ok) throw new Error('Erro ao buscar transações');
  return res.json();
}

export async function addTransaction(transaction) {
  const res = await fetch(`${API_BASE_URL}/transactions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(transaction)
  });
  if (!res.ok) throw new Error('Erro ao adicionar transação');
  return res.json();
}

export async function updateTransaction(transaction) {
  const res = await fetch(`${API_BASE_URL}/transactions/${transaction.id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(transaction)
  });
  if (!res.ok) throw new Error('Erro ao atualizar transação');
  return res.json();
}

export async function deleteTransaction(id) {
  const res = await fetch(`${API_BASE_URL}/transactions/${id}`, {
    method: 'DELETE'
  });
  if (!res.ok) throw new Error('Erro ao deletar transação');
  return res.json();
}

export async function repeatTransaction(id) {
  const res = await fetch(`${API_BASE_URL}/transactions/${id}/repeat`, {
    method: 'POST'
  });
  if (!res.ok) throw new Error('Erro ao repetir transação');
  return res.json();
}

export async function importTransactions(transactions) {
  const res = await fetch(`${API_BASE_URL}/transactions/import`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ transactions })
  });
  if (!res.ok) throw new Error('Erro ao importar transações');
  return res.json();
}
