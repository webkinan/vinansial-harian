import { useEffect, useState } from 'react';
import { Plus, Save, X } from 'lucide-react';
import { CATEGORIES, getTodayDate } from '../utils/format';

function createInitialForm(editingTransaction) {
  if (editingTransaction) {
    return {
      type: editingTransaction.type,
      amount: String(editingTransaction.amount),
      category: editingTransaction.category,
      description: editingTransaction.description || '',
      transaction_date: editingTransaction.transaction_date,
    };
  }

  return {
    type: 'expense',
    amount: '',
    category: CATEGORIES.expense[0],
    description: '',
    transaction_date: getTodayDate(),
  };
}

export default function TransactionForm({
  onSubmit,
  editingTransaction,
  onCancelEdit,
  submitting,
}) {
  const [form, setForm] = useState(() => createInitialForm(editingTransaction));
  const [error, setError] = useState('');

  useEffect(() => {
    setForm(createInitialForm(editingTransaction));
    setError('');
  }, [editingTransaction]);

  const categories = CATEGORIES[form.type] || CATEGORIES.expense;

  function handleTypeChange(nextType) {
    const nextCategories = CATEGORIES[nextType];
    setForm((prev) => ({
      ...prev,
      type: nextType,
      category: nextCategories.includes(prev.category) ? prev.category : nextCategories[0],
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    const numericAmount = Number(form.amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError('Masukkan nominal lebih dari 0.');
      return;
    }

    try {
      await onSubmit({
        type: form.type,
        amount: numericAmount,
        category: form.category,
        description: form.description.trim(),
        transaction_date: form.transaction_date,
      });

      if (!editingTransaction) {
        setForm((prev) => ({
          ...createInitialForm(null),
          type: prev.type,
          category: prev.category,
          transaction_date: prev.transaction_date,
        }));
      }
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
    >
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-base font-semibold text-slate-900">
          {editingTransaction ? 'Edit Transaksi' : 'Catat Transaksi'}
        </h2>
        {editingTransaction && (
          <button
            type="button"
            onClick={onCancelEdit}
            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-3.5 w-3.5" />
            Batal
          </button>
        )}
      </div>

      {/* Type Toggle */}
      <div className="mb-4 grid grid-cols-2 gap-2 rounded-lg bg-slate-100 p-1">
        <button
          type="button"
          onClick={() => handleTypeChange('expense')}
          className={`rounded-md py-2 text-sm font-medium transition ${
            form.type === 'expense'
              ? 'bg-white text-rose-600 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Pengeluaran
        </button>
        <button
          type="button"
          onClick={() => handleTypeChange('income')}
          className={`rounded-md py-2 text-sm font-medium transition ${
            form.type === 'income'
              ? 'bg-white text-emerald-600 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Pemasukan
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-600">
            Nominal (Rp)
          </label>
          <input
            type="number"
            min="1"
            step="any"
            required
            placeholder="Contoh: 25000"
            value={form.amount}
            onChange={(e) => setForm({ ...form, amount: e.target.value })}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-slate-400"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-600">
            Tanggal
          </label>
          <input
            type="date"
            required
            value={form.transaction_date}
            onChange={(e) => setForm({ ...form, transaction_date: e.target.value })}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-slate-400"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-600">
            Kategori
          </label>
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-slate-400"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-600">
            Catatan (opsional)
          </label>
          <input
            type="text"
            maxLength={255}
            placeholder="Contoh: Makan siang"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-slate-400"
          />
        </div>
      </div>

      {error && (
        <p className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-600">
          {error}
        </p>
      )}

      <div className="mt-4 flex justify-end">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {editingTransaction ? (
            <>
              <Save className="h-4 w-4" />
              {submitting ? 'Menyimpan...' : 'Simpan Perubahan'}
            </>
          ) : (
            <>
              <Plus className="h-4 w-4" />
              {submitting ? 'Menyimpan...' : 'Tambah Transaksi'}
            </>
          )}
        </button>
      </div>
    </form>
  );
}
