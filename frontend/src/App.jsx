import { useCallback, useEffect, useState } from 'react';
import {
  createTransaction,
  deleteTransaction,
  fetchTransactions,
  updateTransaction,
} from './api';
import SummaryCards from './components/SummaryCards';
import TransactionForm from './components/TransactionForm';
import TransactionList from './components/TransactionList';
import { getCurrentMonth } from './utils/format';

export default function App() {
  const [transactions, setTransactions] = useState([]);
  const [summary, setSummary] = useState({
    total_income: 0,
    total_expense: 0,
    balance: 0,
  });
  const [filters, setFilters] = useState({
    type: 'all',
    month: getCurrentMonth(),
    search: '',
  });
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchTransactions(filters);
      setTransactions(data.transactions || []);
      setSummary(
        data.summary || {
          total_income: 0,
          total_expense: 0,
          balance: 0,
        }
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleSaveTransaction(payload) {
    setSubmitting(true);
    try {
      if (editingTransaction) {
        await updateTransaction(editingTransaction.id, payload);
        setEditingTransaction(null);
      } else {
        await createTransaction(payload);
      }
      await loadData();
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteTransaction(item) {
    const confirmed = window.confirm(
      `Hapus transaksi "${item.category}" sebesar Rp ${Number(item.amount).toLocaleString('id-ID')}?`
    );
    if (!confirmed) return;

    try {
      await deleteTransaction(item.id);
      if (editingTransaction?.id === item.id) {
        setEditingTransaction(null);
      }
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-4 sm:px-6">
          <div>
            <h1 className="text-lg font-semibold text-slate-900">Vinansial</h1>
            <p className="text-xs text-slate-500">
              Catatan pemasukan & pengeluaran harian
            </p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-6 px-4 py-6 sm:px-6">
        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        <SummaryCards summary={summary} />

        <TransactionForm
          onSubmit={handleSaveTransaction}
          editingTransaction={editingTransaction}
          onCancelEdit={() => setEditingTransaction(null)}
          submitting={submitting}
        />

        <TransactionList
          transactions={transactions}
          filters={filters}
          onFilterChange={setFilters}
          onEdit={(item) => setEditingTransaction(item)}
          onDelete={handleDeleteTransaction}
          loading={loading}
        />
      </main>
    </div>
  );
}
