import { useCallback, useEffect, useState } from 'react';
import { NavLink, Navigate, Route, Routes } from 'react-router-dom';
import { LayoutDashboard, ListOrdered, PlusCircle } from 'lucide-react';
import {
  createTransaction,
  deleteTransaction,
  fetchTransactions,
  updateTransaction,
} from './api';
import DashboardPage from './pages/DashboardPage';
import AddTransactionPage from './pages/AddTransactionPage';
import HistoryPage from './pages/HistoryPage';
import { getCurrentMonth } from './utils/format';

const NAV_ITEMS = [
  { to: '/', label: 'Ringkasan', icon: LayoutDashboard, end: true },
  { to: '/catat', label: 'Catat', icon: PlusCircle },
  { to: '/riwayat', label: 'Riwayat', icon: ListOrdered },
];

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
        <div className="mx-auto flex max-w-4xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <h1 className="text-lg font-semibold text-slate-900">Vinansial</h1>
            <p className="text-xs text-slate-500">
              Catatan pemasukan & pengeluaran harian
            </p>
          </div>

          <nav className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
            {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `inline-flex flex-1 items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition sm:flex-initial ${
                    isActive
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                {label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-6 px-4 py-6 sm:px-6">
        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        <Routes>
          <Route
            path="/"
            element={
              <DashboardPage
                summary={summary}
                transactions={transactions}
                loading={loading}
              />
            }
          />
          <Route
            path="/catat"
            element={
              <AddTransactionPage
                onSubmit={handleSaveTransaction}
                editingTransaction={editingTransaction}
                onCancelEdit={() => setEditingTransaction(null)}
                submitting={submitting}
              />
            }
          />
          <Route
            path="/riwayat"
            element={
              <HistoryPage
                transactions={transactions}
                filters={filters}
                onFilterChange={setFilters}
                onEdit={(item) => setEditingTransaction(item)}
                onDelete={handleDeleteTransaction}
                loading={loading}
              />
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}
