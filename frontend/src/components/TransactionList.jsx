import { Pencil, Search, Trash2 } from 'lucide-react';
import { formatDateId, formatRupiah } from '../utils/format';

export default function TransactionList({
  transactions,
  filters,
  onFilterChange,
  onEdit,
  onDelete,
  loading,
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-xs">
      {/* Header & Filters */}
      <div className="flex flex-col gap-3 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-base font-semibold text-slate-900">Riwayat Transaksi</h2>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 sm:flex-initial">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Cari catatan / kategori..."
              value={filters.search}
              onChange={(e) => onFilterChange({ ...filters, search: e.target.value })}
              className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pr-3 pl-9 text-sm text-slate-900 outline-none transition focus:border-slate-400 sm:w-48"
            />
          </div>

          <select
            value={filters.type}
            onChange={(e) => onFilterChange({ ...filters, type: e.target.value })}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700 outline-none transition focus:border-slate-400"
          >
            <option value="all">Semua Tipe</option>
            <option value="income">Pemasukan</option>
            <option value="expense">Pengeluaran</option>
          </select>

          <input
            type="month"
            value={filters.month}
            onChange={(e) => onFilterChange({ ...filters, month: e.target.value })}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700 outline-none transition focus:border-slate-400"
          />

          {filters.month && (
            <button
              type="button"
              onClick={() => onFilterChange({ ...filters, month: '' })}
              className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-700"
            >
              Semua Bulan
            </button>
          )}
        </div>
      </div>

      {/* List */}
      {loading ? (
        <div className="p-8 text-center text-sm text-slate-500">Memuat data...</div>
      ) : transactions.length === 0 ? (
        <div className="p-10 text-center text-sm text-slate-500">
          Belum ada transaksi yang tercatat.
        </div>
      ) : (
        <ul className="divide-y divide-slate-100">
          {transactions.map((item) => {
            const isIncome = item.type === 'income';
            return (
              <li
                key={item.id}
                className="flex items-center justify-between gap-4 px-5 py-4 transition hover:bg-slate-50/70"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                      {item.category}
                    </span>
                    <span className="text-xs text-slate-400">
                      {formatDateId(item.transaction_date)}
                    </span>
                  </div>
                  {item.description && (
                    <p className="mt-1 truncate text-sm text-slate-600">{item.description}</p>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`text-sm font-semibold whitespace-nowrap ${
                      isIncome ? 'text-emerald-600' : 'text-rose-600'
                    }`}
                  >
                    {isIncome ? '+' : '-'} {formatRupiah(item.amount)}
                  </span>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onEdit(item)}
                      title="Edit transaksi"
                      className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(item)}
                      title="Hapus transaksi"
                      className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
