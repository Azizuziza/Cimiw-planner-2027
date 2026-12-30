import { useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatIDR, getTodayKey, makeId } from '../../lib/format';
import type { FinanceState, FinanceTx, SavingsGoal } from '../../types/app';

const TX_CATEGORIES = [
  'Salary',
  'Side Project',
  'Gift',
  'Housing',
  'Groceries',
  'Dining',
  'Transport',
  'Self-Care',
  'Shopping',
  'Bills',
  'Savings',
];

const CHART_COLORS = ['#B86F7A', '#556B5B', '#D4AF6A', '#8F6CD8', '#5C98BF', '#D48A6A'];

interface FinanceViewProps {
  finance: FinanceState;
  onChange: (next: FinanceState) => void;
}

export function FinanceView({ finance, onChange }: FinanceViewProps) {
  const [txType, setTxType] = useState<'income' | 'expense'>('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Groceries');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(getTodayKey());

  const [goalName, setGoalName] = useState('');
  const [goalTarget, setGoalTarget] = useState('');
  const [goalDeadline, setGoalDeadline] = useState('2027-12-01');

  const totals = useMemo(() => {
    const income = finance.transactions
      .filter((t) => t.type === 'income')
      .reduce((acc, t) => acc + t.amount, 0);
    const expense = finance.transactions
      .filter((t) => t.type === 'expense')
      .reduce((acc, t) => acc + t.amount, 0);
    return { income, expense, balance: income - expense };
  }, [finance.transactions]);

  const expenseByCategory = useMemo(() => {
    const map: Record<string, number> = {};
    for (const tx of finance.transactions) {
      if (tx.type !== 'expense') continue;
      map[tx.category] = (map[tx.category] || 0) + tx.amount;
    }
    return Object.entries(map)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [finance.transactions]);

  const summaryChartData = useMemo(
    () => [
      { name: 'Income', amount: totals.income },
      { name: 'Expenses', amount: totals.expense },
    ],
    [totals],
  );

  const handleAddTx = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(String(amount).replace(/[^\d]/g, ''));
    if (!numeric || numeric <= 0) return;
    const tx: FinanceTx = {
      id: makeId('tx'),
      type: txType,
      amount: numeric,
      category,
      description: description.trim() || category,
      date,
    };
    onChange({ ...finance, transactions: [tx, ...finance.transactions] });
    setAmount('');
    setDescription('');
  };

  const handleAddGoal = (e: React.FormEvent) => {
    e.preventDefault();
    const targetNum = Number(String(goalTarget).replace(/[^\d]/g, ''));
    if (!goalName.trim() || !targetNum) return;
    const g: SavingsGoal = {
      id: makeId('sav'),
      name: goalName.trim(),
      targetAmount: targetNum,
      currentAmount: 0,
      deadline: goalDeadline,
    };
    onChange({ ...finance, savingsGoals: [...finance.savingsGoals, g] });
    setGoalName('');
    setGoalTarget('');
  };

  const handleDeposit = (id: string, delta: number) => {
    onChange({
      ...finance,
      savingsGoals: finance.savingsGoals.map((g) =>
        g.id === id ? { ...g, currentAmount: Math.max(0, g.currentAmount + delta) } : g,
      ),
    });
  };

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b" style={{ borderColor: 'var(--border)' }}>
        <h1 className="font-display text-4xl sm:text-5xl leading-tight" style={{ color: 'var(--text)' }}>
          Finance Tracker
        </h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
          Income, expenses, and savings goals in Indonesian Rupiah (IDR)
        </p>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="theme-card p-5">
          <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Total Income</div>
          <div className="mt-1 font-mono-num text-xl sm:text-2xl font-semibold" style={{ color: 'var(--text)' }}>
            {formatIDR(totals.income)}
          </div>
        </div>
        <div className="theme-card p-5">
          <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Total Expenses</div>
          <div className="mt-1 font-mono-num text-xl sm:text-2xl font-semibold" style={{ color: 'var(--text)' }}>
            {formatIDR(totals.expense)}
          </div>
        </div>
        <div className="theme-card p-5">
          <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Net Cash Flow</div>
          <div className="mt-1 font-mono-num text-xl sm:text-2xl font-semibold" style={{ color: 'var(--accent)' }}>
            {formatIDR(totals.balance)}
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="theme-card p-5">
          <h2 className="font-heading text-lg font-semibold mb-4" style={{ color: 'var(--text)' }}>
            Income vs Expenses
          </h2>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={summaryChartData}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tickFormatter={(v) => `${Math.round(v / 1000000)}M`} tick={{ fontSize: 11 }} />
                <Tooltip formatter={(val) => formatIDR(Number(val))} />
                <Bar dataKey="amount" radius={[6, 6, 0, 0]}>
                  <Cell fill="#556B5B" />
                  <Cell fill="#B86F7A" />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="theme-card p-5">
          <h2 className="font-heading text-lg font-semibold mb-4" style={{ color: 'var(--text)' }}>
            Expenses by Category
          </h2>
          {expenseByCategory.length === 0 ? (
            <div className="h-56 flex items-center justify-center text-sm" style={{ color: 'var(--text-muted)' }}>
              Add an expense to see your breakdown.
            </div>
          ) : (
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={expenseByCategory}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={48}
                    outerRadius={80}
                    paddingAngle={2}
                  >
                    {expenseByCategory.map((_, i) => (
                      <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(val) => formatIDR(Number(val))} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Add transaction */}
      <form onSubmit={handleAddTx} className="theme-card p-5 space-y-3">
        <h2 className="font-heading text-lg font-semibold" style={{ color: 'var(--text)' }}>
          Log Income or Expense
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          <select
            value={txType}
            onChange={(e) => setTxType(e.target.value as 'income' | 'expense')}
            className="theme-input px-3 py-2.5 text-sm min-h-[42px]"
          >
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>
          <input
            type="number"
            min="1"
            step="1000"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Amount (Rp)"
            className="theme-input px-3.5 py-2.5 text-sm font-mono-num min-h-[42px]"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="theme-input px-3 py-2.5 text-sm min-h-[42px]"
          >
            {TX_CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <input
            type="text"
            maxLength={80}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Note..."
            className="theme-input px-3.5 py-2.5 text-sm min-h-[42px]"
          />
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="theme-input px-3 py-2.5 text-sm min-h-[42px]"
          />
        </div>
        <button type="submit" className="theme-btn-primary px-5 py-2 text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer min-h-[42px]">
          <Plus className="w-4 h-4" /> Record entry
        </button>
      </form>

      {/* Savings Goals */}
      <section className="space-y-4">
        <h2 className="font-heading text-2xl font-semibold" style={{ color: 'var(--text)' }}>
          Savings Goals
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {finance.savingsGoals.map((g) => {
            const pct = g.targetAmount > 0 ? Math.min(100, Math.round((g.currentAmount / g.targetAmount) * 100)) : 0;
            return (
              <div key={g.id} className="theme-card p-5 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-heading text-lg font-semibold" style={{ color: 'var(--text)' }}>{g.name}</h3>
                    <p className="text-xs font-mono-num" style={{ color: 'var(--text-muted)' }}>Due {g.deadline}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onChange({ ...finance, savingsGoals: finance.savingsGoals.filter((s) => s.id !== g.id) })}
                    className="w-7 h-7 flex items-center justify-center opacity-50 hover:opacity-100 text-rose-500 cursor-pointer"
                    aria-label={`Delete savings goal ${g.name}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-mono-num">
                    <span style={{ color: 'var(--text)' }}>{formatIDR(g.currentAmount)}</span>
                    <span style={{ color: 'var(--text-muted)' }}>{pct}%</span>
                  </div>
                  <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--accent-soft)' }}>
                    <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: 'var(--accent)' }} />
                  </div>
                  <p className="text-[11px] font-mono-num" style={{ color: 'var(--text-muted)' }}>
                    Target: {formatIDR(g.targetAmount)}
                  </p>
                </div>
                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleDeposit(g.id, 500000)}
                    className="theme-btn-secondary flex-1 py-1.5 text-xs font-medium cursor-pointer"
                  >
                    +Rp 500k
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeposit(g.id, 1000000)}
                    className="theme-btn-secondary flex-1 py-1.5 text-xs font-medium cursor-pointer"
                  >
                    +Rp 1M
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <form onSubmit={handleAddGoal} className="theme-card p-4 flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={goalName}
            onChange={(e) => setGoalName(e.target.value)}
            placeholder="New savings goal name..."
            className="theme-input flex-1 px-3.5 py-2 text-sm min-h-[42px]"
          />
          <input
            type="number"
            min="10000"
            value={goalTarget}
            onChange={(e) => setGoalTarget(e.target.value)}
            placeholder="Target (Rp)"
            className="theme-input px-3.5 py-2 text-sm font-mono-num min-h-[42px]"
          />
          <input
            type="date"
            value={goalDeadline}
            onChange={(e) => setGoalDeadline(e.target.value)}
            className="theme-input px-3 py-2 text-sm min-h-[42px]"
          />
          <button type="submit" className="theme-btn-secondary px-4 py-2 text-sm font-medium cursor-pointer min-h-[42px]">
            Add goal
          </button>
        </form>
      </section>

      {/* Transactions Ledger */}
      <section className="theme-card p-5">
        <h2 className="font-heading text-lg font-semibold mb-3" style={{ color: 'var(--text)' }}>
          Recent Transactions
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs border-b" style={{ color: 'var(--text-muted)', borderColor: 'var(--border)' }}>
                <th className="py-2 pr-3 font-medium">Date</th>
                <th className="py-2 pr-3 font-medium">Description</th>
                <th className="py-2 pr-3 font-medium">Category</th>
                <th className="py-2 pr-3 font-medium text-right">Amount</th>
                <th className="py-2 w-10" />
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: 'var(--border)' }}>
              {finance.transactions.map((tx) => (
                <tr key={tx.id} style={{ borderColor: 'var(--border)' }}>
                  <td className="py-2.5 pr-3 font-mono-num text-xs whitespace-nowrap" style={{ color: 'var(--text-muted)' }}>
                    {tx.date}
                  </td>
                  <td className="py-2.5 pr-3" style={{ color: 'var(--text)' }}>{tx.description}</td>
                  <td className="py-2.5 pr-3 text-xs" style={{ color: 'var(--text-muted)' }}>{tx.category}</td>
                  <td
                    className="py-2.5 pr-3 text-right font-mono-num font-medium whitespace-nowrap"
                    style={{ color: tx.type === 'income' ? '#3E7A5C' : '#B84A5A' }}
                  >
                    {tx.type === 'income' ? '+' : '−'}
                    {formatIDR(tx.amount)}
                  </td>
                  <td className="py-2.5 text-right">
                    <button
                      type="button"
                      onClick={() =>
                        onChange({
                          ...finance,
                          transactions: finance.transactions.filter((t) => t.id !== tx.id),
                        })
                      }
                      className="w-7 h-7 inline-flex items-center justify-center opacity-50 hover:opacity-100 text-rose-500 cursor-pointer"
                      aria-label={`Delete ${tx.description}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
