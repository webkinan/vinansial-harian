import { ArrowDownLeft, ArrowUpRight, Wallet } from 'lucide-react';
import { formatRupiah } from '../utils/format';

export default function SummaryCards({ summary }) {
  const cards = [
    {
      label: 'Saldo',
      value: summary.balance,
      icon: Wallet,
      iconBg: 'bg-slate-100 text-slate-700',
      valueColor: summary.balance < 0 ? 'text-rose-600' : 'text-slate-900',
    },
    {
      label: 'Pemasukan',
      value: summary.total_income,
      icon: ArrowDownLeft,
      iconBg: 'bg-emerald-50 text-emerald-600',
      valueColor: 'text-emerald-600',
    },
    {
      label: 'Pengeluaran',
      value: summary.total_expense,
      icon: ArrowUpRight,
      iconBg: 'bg-rose-50 text-rose-600',
      valueColor: 'text-rose-600',
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500">{card.label}</span>
              <span className={`rounded-lg p-2 ${card.iconBg}`}>
                <Icon className="h-4 w-4" />
              </span>
            </div>
            <p className={`mt-3 text-2xl font-semibold tracking-tight ${card.valueColor}`}>
              {formatRupiah(card.value)}
            </p>
          </div>
        );
      })}
    </div>
  );
}
