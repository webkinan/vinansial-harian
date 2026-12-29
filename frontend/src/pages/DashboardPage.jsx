import { Link } from 'react-router-dom';
import { ArrowRight, Plus } from 'lucide-react';
import SummaryCards from '../components/SummaryCards';
import { formatDateId, formatRupiah } from '../utils/format';

export default function DashboardPage({ summary, transactions, loading }) {
  const recentTransactions = transactions.slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Ringkasan Bulan Ini</h2>
          <p className="text-xs text-slate-500">
            Pantau saldo, pemasukan, dan pengeluaran Anda
          </p>
        </div>
        <Link
          to="/catat"
          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
        >
          <Plus className="h-4 w-4" />
          Catat Transaksi
        </Link>
      </div>

      <SummaryCards summary={summary} />

      <div className="rounded-xl border border-slate-200 bg-white shadow-xs">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <h3 className="text-sm font-semibold text-slate-900">Transaksi Terbaru</h3>
          <Link
            to="/riwayat"
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 transition hover:text-slate-900"
          >
            Lihat Semua
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">Memuat data...</div>
        ) : recentTransactions.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            Belum ada transaksi bulan ini.
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {recentTransactions.map((item) => {
              const isIncome = item.type === 'income';
              return (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-4 px-5 py-3.5"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                        {item.category}
                      </span>
                      <span className="text-xs text-slate-400">
                        {formatDateId(item.transaction_date)}
                      </span>
                    </div>
                    {item.description && (
                      <p className="mt-1 truncate text-sm text-slate-600">
                        {item.description}
                      </p>
                    )}
                  </div>

                  <span
                    className={`text-sm font-semibold whitespace-nowrap ${
                      isIncome ? 'text-emerald-600' : 'text-rose-600'
                    }`}
                  >
                    {isIncome ? '+' : '-'} {formatRupiah(item.amount)}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
