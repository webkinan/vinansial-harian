import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import TransactionForm from '../components/TransactionForm';

export default function AddTransactionPage({
  onSubmit,
  editingTransaction,
  onCancelEdit,
  submitting,
}) {
  const navigate = useNavigate();
  const [successMessage, setSuccessMessage] = useState('');

  async function handleSave(payload) {
    setSuccessMessage('');
    await onSubmit(payload);
    if (editingTransaction) {
      navigate('/riwayat');
    } else {
      setSuccessMessage('Transaksi berhasil disimpan.');
    }
  }

  function handleCancel() {
    onCancelEdit();
    navigate('/riwayat');
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold text-slate-900">
          {editingTransaction ? 'Edit Transaksi' : 'Catat Transaksi'}
        </h2>
        <p className="text-xs text-slate-500">
          Tambahkan pemasukan atau pengeluaran harian Anda
        </p>
      </div>

      {successMessage && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      <TransactionForm
        onSubmit={handleSave}
        editingTransaction={editingTransaction}
        onCancelEdit={handleCancel}
        submitting={submitting}
      />
    </div>
  );
}
