import { useNavigate } from 'react-router-dom';
import TransactionList from '../components/TransactionList';

export default function HistoryPage({
  transactions,
  filters,
  onFilterChange,
  onEdit,
  onDelete,
  loading,
}) {
  const navigate = useNavigate();

  function handleEdit(item) {
    onEdit(item);
    navigate('/catat');
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold text-slate-900">Riwayat Transaksi</h2>
        <p className="text-xs text-slate-500">
          Filter, cari, ubah, atau hapus catatan transaksi Anda
        </p>
      </div>

      <TransactionList
        transactions={transactions}
        filters={filters}
        onFilterChange={onFilterChange}
        onEdit={handleEdit}
        onDelete={onDelete}
        loading={loading}
      />
    </div>
  );
}
