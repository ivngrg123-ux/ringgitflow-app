import React, { useState, useEffect, useMemo } from 'react';
import {
  LayoutDashboard,
  Receipt,
  PieChart,
  Cloud,
  Plus,
  Utensils,
  Car,
  ShoppingBag,
  Dumbbell,
  Film,
  Zap,
  Sparkles,
  Wallet,
  CheckCircle2,
  RefreshCw,
  Search,
  Trash2,
  ArrowUpRight,
  ArrowDownRight,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Check,
  X,
  Download,
  RotateCcw,
  KeyRound,
  ShieldCheck,
  CreditCard,
  QrCode,
  Banknote,
  Smartphone,
  TrendingUp,
  TrendingDown,
  CandlestickChart
} from 'lucide-react';

/**
 * RinggitFlow — Mobile-First Personal Finance Tracker (MYR)
 * Designed with an obsidian fintech palette, tabular numbers,
 * optimistic localStorage persistence, and Google Apps Script Webhook sync.
 */

// --- Configuration & Constants ---

const CATEGORIES = [
  { id: 'food', name: 'Food & Dining', color: '#10b981', bg: 'bg-emerald-500/15', text: 'text-emerald-400', border: 'border-emerald-500/30', icon: Utensils, type: 'expense' },
  { id: 'commute', name: 'Fuel & Commute', color: '#38bdf8', bg: 'bg-sky-500/15', text: 'text-sky-400', border: 'border-sky-500/30', icon: Car, type: 'expense' },
  { id: 'groceries', name: 'Groceries', color: '#a78bfa', bg: 'bg-violet-500/15', text: 'text-violet-400', border: 'border-violet-500/30', icon: ShoppingBag, type: 'expense' },
  { id: 'fitness', name: 'Fitness & Sports', color: '#fb923c', bg: 'bg-orange-500/15', text: 'text-orange-400', border: 'border-orange-500/30', icon: Dumbbell, type: 'expense' },
  { id: 'bills', name: 'Bills & Utilities', color: '#f43f5e', bg: 'bg-rose-500/15', text: 'text-rose-400', border: 'border-rose-500/30', icon: Zap, type: 'expense' },
  { id: 'entertainment', name: 'Entertainment', color: '#facc15', bg: 'bg-yellow-500/15', text: 'text-yellow-400', border: 'border-yellow-500/30', icon: Film, type: 'expense' },
  { id: 'shopping', name: 'Shopping', color: '#e879f9', bg: 'bg-fuchsia-500/15', text: 'text-fuchsia-400', border: 'border-fuchsia-500/30', icon: Sparkles, type: 'expense' },
  { id: 'income', name: 'Allowance / Income', color: '#34d399', bg: 'bg-emerald-400/15', text: 'text-emerald-300', border: 'border-emerald-400/30', icon: Wallet, type: 'income' }
];

const PAYMENT_METHODS = [
  { id: 'DuitNow QR', label: 'DuitNow QR', icon: QrCode },
  { id: 'GrabPay', label: 'GrabPay', icon: Smartphone },
  { id: 'Card', label: 'Debit / Card', icon: CreditCard },
  { id: 'Cash', label: 'Cash', icon: Banknote }
];

const DEFAULT_BUDGETS = {
  food: 650,
  commute: 300,
  groceries: 350,
  fitness: 180,
  bills: 250,
  entertainment: 200,
  shopping: 250
};

const DEFAULT_INVESTMENTS = [
  {
    id: 'inv-1',
    ticker: 'NYSEARCA:VOO',
    name: 'Vanguard S&P 500 ETF',
    shares: 2.5,
    avgCost: 510.00,
    currency: 'USD',
    livePrice: 548.20,
    fxRate: 4.45
  },
  {
    id: 'inv-2',
    ticker: 'NASDAQ:NVDA',
    name: 'NVIDIA Corp.',
    shares: 6,
    avgCost: 118.50,
    currency: 'USD',
    livePrice: 136.40,
    fxRate: 4.45
  },
  {
    id: 'inv-3',
    ticker: 'KLSE:1155',
    name: 'Malayan Banking Bhd (Maybank)',
    shares: 200,
    avgCost: 9.85,
    currency: 'MYR',
    livePrice: 10.32,
    fxRate: 1
  }
];

const getCurrentMonthKey = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
};

const buildSeedTransactions = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const maxDay = Math.min(now.getDate(), 28);
  const dayStr = (d) => `${y}-${m}-${String(Math.max(1, Math.min(maxDay, d))).padStart(2, '0')}`;

  return [
    { id: 'tx-1', date: dayStr(1), type: 'income', category: 'income', merchant: 'Monthly Allowance & Freelance', paymentMethod: 'DuitNow QR', amount: 2800.00 },
    { id: 'tx-2', date: dayStr(2), type: 'expense', category: 'bills', merchant: 'Unifi Mobile & iCloud+', paymentMethod: 'Card', amount: 89.90 },
    { id: 'tx-3', date: dayStr(3), type: 'expense', category: 'groceries', merchant: 'Jaya Grocer (Chicken, Eggs, Oats)', paymentMethod: 'DuitNow QR', amount: 114.50 },
    { id: 'tx-4', date: dayStr(4), type: 'expense', category: 'commute', merchant: 'Petronas RON95 Full Tank', paymentMethod: 'Card', amount: 68.00 },
    { id: 'tx-5', date: dayStr(5), type: 'expense', category: 'food', merchant: 'Village Park Nasi Lemak', paymentMethod: 'DuitNow QR', amount: 18.50 },
    { id: 'tx-6', date: dayStr(7), type: 'expense', category: 'fitness', merchant: 'Anytime Fitness Monthly Pass', paymentMethod: 'Card', amount: 149.00 },
    { id: 'tx-7', date: dayStr(8), type: 'expense', category: 'food', merchant: 'Zus Coffee & Croissant', paymentMethod: 'GrabPay', amount: 16.80 },
    { id: 'tx-8', date: dayStr(10), type: 'expense', category: 'groceries', merchant: 'Lotus’s Weekly Meal Prep', paymentMethod: 'DuitNow QR', amount: 96.40 },
    { id: 'tx-9', date: dayStr(11), type: 'expense', category: 'commute', merchant: 'Touch ’n Go RFID Reload', paymentMethod: 'GrabPay', amount: 50.00 },
    { id: 'tx-10', date: dayStr(12), type: 'expense', category: 'entertainment', merchant: 'GSC IMAX Ticket + Popcorn', paymentMethod: 'Card', amount: 48.00 },
    { id: 'tx-11', date: dayStr(14), type: 'expense', category: 'food', merchant: 'Mamak Teh Tarik & Ayam Tandoori', paymentMethod: 'Cash', amount: 14.50 },
    { id: 'tx-12', date: dayStr(15), type: 'income', category: 'income', merchant: 'UI Design Side Gig Payout', paymentMethod: 'DuitNow QR', amount: 450.00 },
    { id: 'tx-13', date: dayStr(16), type: 'expense', category: 'shopping', merchant: 'Uniqlo AIRism Oversized Tee', paymentMethod: 'Card', amount: 79.90 },
    { id: 'tx-14', date: dayStr(17), type: 'expense', category: 'food', merchant: 'Sushi Zanmai Dinner', paymentMethod: 'DuitNow QR', amount: 64.20 },
    { id: 'tx-15', date: dayStr(18), type: 'expense', category: 'commute', merchant: 'Shell V-Power & Car Wash', paymentMethod: 'DuitNow QR', amount: 75.00 },
    { id: 'tx-16', date: dayStr(19), type: 'expense', category: 'food', merchant: 'GrabFood Poke Bowl Lunch', paymentMethod: 'GrabPay', amount: 26.90 }
  ];
};

const formatRM = (val, showSign = false) => {
  const num = Number(val) || 0;
  const formatted = Math.abs(num).toLocaleString('en-MY', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
  if (showSign) {
    return `${num >= 0 ? '+' : '-'}RM ${formatted}`;
  }
  return `RM ${formatted}`;
};

const formatMonthLabel = (monthKey) => {
  const [year, month] = monthKey.split('-');
  const date = new Date(Number(year), Number(month) - 1, 1);
  return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
};

const shiftMonth = (monthKey, delta) => {
  const [year, month] = monthKey.split('-').map(Number);
  const date = new Date(year, month - 1 + delta, 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
};

// --- Main Application Component ---

export default function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonthKey);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const [transactions, setTransactions] = useState(() => {
    try {
      const saved = localStorage.getItem('rf_transactions_v1');
      return saved ? JSON.parse(saved) : buildSeedTransactions();
    } catch {
      return buildSeedTransactions();
    }
  });

  const [budgets, setBudgets] = useState(() => {
    try {
      const saved = localStorage.getItem('rf_budgets_v1');
      return saved ? JSON.parse(saved) : DEFAULT_BUDGETS;
    } catch {
      return DEFAULT_BUDGETS;
    }
  });

  const [investments, setInvestments] = useState(() => {
    try {
      const saved = localStorage.getItem('rf_investments_v1');
      return saved ? JSON.parse(saved) : DEFAULT_INVESTMENTS;
    } catch {
      return DEFAULT_INVESTMENTS;
    }
  });

  const [webhookUrl, setWebhookUrl] = useState(() => {
    try {
      return localStorage.getItem('rf_webhook_url_v1') || '';
    } catch {
      return '';
    }
  });

  const [secretToken, setSecretToken] = useState(() => {
    try {
      return localStorage.getItem('rf_secret_token_v1') || 'ringgitflow-2026';
    } catch {
      return 'ringgitflow-2026';
    }
  });

  const [syncStatus, setSyncStatus] = useState('synced');
  const [lastSyncedAt, setLastSyncedAt] = useState(() => {
    return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  });

  useEffect(() => {
    try {
      localStorage.setItem('rf_transactions_v1', JSON.stringify(transactions));
    } catch (e) {
      console.error('Failed saving transactions:', e);
    }
  }, [transactions]);

  useEffect(() => {
    try {
      localStorage.setItem('rf_budgets_v1', JSON.stringify(budgets));
    } catch (e) {
      console.error('Failed saving budgets:', e);
    }
  }, [budgets]);

  useEffect(() => {
    try {
      localStorage.setItem('rf_investments_v1', JSON.stringify(investments));
    } catch (e) {
      console.error('Failed saving investments:', e);
    }
  }, [investments]);

  useEffect(() => {
    try {
      localStorage.setItem('rf_webhook_url_v1', webhookUrl);
    } catch (e) {
      console.error('Failed saving webhook URL:', e);
    }
  }, [webhookUrl]);

  useEffect(() => {
    try {
      localStorage.setItem('rf_secret_token_v1', secretToken);
    } catch (e) {
      console.error('Failed saving secret token:', e);
    }
  }, [secretToken]);

  const showToast = (message, subtext = '') => {
    setToast({ message, subtext, id: Date.now() });
    setTimeout(() => {
      setToast((prev) => (prev && Date.now() - prev.id >= 2900 ? null : prev));
    }, 3000);
  };

  const resolveCategoryId = (rawCat, txType) => {
    if (txType === 'income') return 'income';
    const byId = CATEGORIES.find((c) => c.id === rawCat);
    if (byId) return byId.id;
    const byName = CATEGORIES.find((c) => c.name.toLowerCase() === String(rawCat).toLowerCase());
    return byName ? byName.id : 'food';
  };

  const triggerSync = async (payload = null, overrideUrl = null, overrideToken = null, silent = false) => {
    const activeUrl = (overrideUrl !== null ? overrideUrl : webhookUrl).trim();
    const activeToken = (overrideToken !== null ? overrideToken : secretToken).trim();

    setSyncStatus('syncing');

    if (activeUrl && activeUrl.startsWith('https://')) {
      try {
        if (payload) {
          const res = await fetch(activeUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify({ ...payload, token: activeToken })
          });
          const data = await res.json();
          if (data.status !== 'ok') {
            throw new Error(data.message || 'Apps Script rejected POST');
          }
        } else {
          const urlObj = new URL(activeUrl);
          if (activeToken) urlObj.searchParams.set('token', activeToken);

          const res = await fetch(urlObj.toString(), { method: 'GET' });
          const data = await res.json();
          if (data.status !== 'ok') {
            throw new Error(data.message || 'Apps Script rejected GET');
          }

          if (Array.isArray(data.transactions)) {
            const normalizedTx = data.transactions.map((t) => ({
              ...t,
              category: resolveCategoryId(t.category, t.type),
              amount: Number(t.amount) || 0
            }));
            setTransactions(normalizedTx);
          }

          if (data.budgets && Object.keys(data.budgets).length > 0) {
            setBudgets((prev) => ({ ...prev, ...data.budgets }));
          }

          if (Array.isArray(data.investments)) {
            setInvestments(data.investments);
          }
        }

        setSyncStatus('synced');
        setLastSyncedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
        if (!silent && !payload) {
          showToast('Synced with Google Sheets', 'Ledger, budgets & live Moomoo prices updated');
        }
      } catch (err) {
        console.error('Two-way sync error:', err);
        setSyncStatus('error');
        if (!silent) {
          showToast('Sync failed — check URL or Token', err.message || 'Verify Apps Script deployment');
        }
      }
    } else {
      setTimeout(() => {
        setSyncStatus('synced');
        setLastSyncedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      }, 500);
    }
  };

  useEffect(() => {
    if (webhookUrl && webhookUrl.startsWith('https://')) {
      triggerSync(null, webhookUrl, secretToken, true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAddTransaction = (newTx) => {
    const entry = {
      ...newTx,
      id: `tx-${Date.now()}`
    };
    setTransactions((prev) => [entry, ...prev]);
    setIsAddModalOpen(false);

    if (entry.date && entry.date.slice(0, 7) !== selectedMonth) {
      setSelectedMonth(entry.date.slice(0, 7));
    }

    triggerSync({
      action: 'append',
      id: entry.id,
      Date: entry.date,
      Type: entry.type === 'income' ? 'Income' : 'Expense',
      Category: CATEGORIES.find((c) => c.id === entry.category)?.name || entry.category,
      Merchant: entry.merchant,
      PaymentMethod: entry.paymentMethod,
      Amount_MYR: entry.amount
    });

    showToast(
      `${entry.type === 'income' ? 'Income' : 'Expense'} logged • ${formatRM(entry.amount)}`,
      webhookUrl ? 'Saved locally • Synced to Google Sheet' : 'Saved locally • Sheet Demo Sync Ready'
    );
  };

  const handleDeleteTransaction = (id) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
    triggerSync({ action: 'delete', id });
    showToast('Transaction removed', webhookUrl ? 'Deleted from local & Google Sheet' : 'Updated local ledger');
  };

  const handleUpdateBudgets = (nextBudgets) => {
    setBudgets(nextBudgets);
    const budgetRows = CATEGORIES.filter((c) => c.type === 'expense').map((cat) => ({
      categoryId: cat.id,
      categoryName: cat.name,
      limit: Number(nextBudgets[cat.id]) || 0
    }));
    triggerSync({ action: 'updateBudgets', budgets: budgetRows });
  };

  const handleUpsertInvestment = async (newPos) => {
    const existing = investments.find(
      (item) => item.ticker.toUpperCase() === newPos.ticker.toUpperCase()
    );

    let merged;
    if (existing) {
      const totalShares = Number(existing.shares) + Number(newPos.shares);
      const weightedAvgCost =
        totalShares > 0
          ? (Number(existing.shares) * Number(existing.avgCost) +
              Number(newPos.shares) * Number(newPos.avgCost)) /
            totalShares
          : Number(newPos.avgCost);

      merged = {
        ...existing,
        name: newPos.name || existing.name,
        shares: Number(totalShares.toFixed(4)),
        avgCost: Number(weightedAvgCost.toFixed(4)),
        currency: newPos.currency,
        livePrice: Number(newPos.livePrice) || existing.livePrice,
        fxRate: newPos.currency === 'USD' ? existing.fxRate || 4.45 : 1
      };
      setInvestments((prev) => prev.map((p) => (p.id === existing.id ? merged : p)));
    } else {
      merged = {
        id: `inv-${Date.now()}`,
        ticker: newPos.ticker.toUpperCase().trim(),
        name: newPos.name.trim() || newPos.ticker.toUpperCase().trim(),
        shares: Number(newPos.shares),
        avgCost: Number(newPos.avgCost),
        currency: newPos.currency,
        livePrice: Number(newPos.livePrice) || Number(newPos.avgCost),
        fxRate: newPos.currency === 'USD' ? 4.45 : 1
      };
      setInvestments((prev) => [merged, ...prev]);
    }

    const activeUrl = webhookUrl.trim();
    const activeToken = secretToken.trim();
    if (activeUrl && activeUrl.startsWith('https://')) {
      setSyncStatus('syncing');
      try {
        const res = await fetch(activeUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({
            action: 'upsertInvestment',
            token: activeToken,
            investment: merged
          })
        });
        const data = await res.json();
        if (data.status === 'ok' && data.livePrice) {
          setInvestments((prev) =>
            prev.map((item) =>
              item.id === merged.id
                ? { ...item, livePrice: Number(data.livePrice), fxRate: Number(data.fxRate) || item.fxRate }
                : item
            )
          );
        }
        setSyncStatus('synced');
        setLastSyncedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      } catch (e) {
        console.error('Investment sync error:', e);
        setSyncStatus('error');
      }
    }

    showToast(
      existing ? `Averaged into ${merged.ticker}` : `Added ${merged.ticker} to Moomoo`,
      webhookUrl ? 'Live Google Finance price active' : 'Saved locally • Connect Sheet for live prices'
    );
  };

  const handleDeleteInvestment = (id) => {
    setInvestments((prev) => prev.filter((item) => item.id !== id));
    triggerSync({ action: 'deleteInvestment', id });
    showToast('Position removed', 'Updated Moomoo portfolio');
  };

  const monthlyTransactions = useMemo(() => {
    return transactions
      .filter((t) => t.date.startsWith(selectedMonth))
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [transactions, selectedMonth]);

  const metrics = useMemo(() => {
    let totalIncome = 0;
    let totalSpent = 0;
    const categoryTotals = {};

    monthlyTransactions.forEach((tx) => {
      if (tx.type === 'income') {
        totalIncome += Number(tx.amount);
      } else {
        totalSpent += Number(tx.amount);
        categoryTotals[tx.category] = (categoryTotals[tx.category] || 0) + Number(tx.amount);
      }
    });

    const totalBudget = Object.values(budgets).reduce((acc, v) => acc + Number(v || 0), 0);
    const budgetRemaining = totalBudget - totalSpent;
    const netCashFlow = totalIncome - totalSpent;
    const burnPct = totalBudget > 0 ? Math.min(100, Math.round((totalSpent / totalBudget) * 100)) : 0;

    return {
      totalIncome,
      totalSpent,
      totalBudget,
      budgetRemaining,
      netCashFlow,
      burnPct,
      categoryTotals
    };
  }, [monthlyTransactions, budgets]);

  const portfolioStats = useMemo(() => {
    let costMYR = 0;
    let valueMYR = 0;
    investments.forEach((pos) => {
      const fx = pos.currency === 'USD' ? Number(pos.fxRate) || 4.45 : 1;
      costMYR += Number(pos.shares) * Number(pos.avgCost) * fx;
      valueMYR += Number(pos.shares) * Number(pos.livePrice) * fx;
    });
    const pnlMYR = valueMYR - costMYR;
    const pnlPct = costMYR > 0 ? (pnlMYR / costMYR) * 100 : 0;
    return { costMYR, valueMYR, pnlMYR, pnlPct };
  }, [investments]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex justify-center selection:bg-emerald-500/30 selection:text-emerald-200 font-sans antialiased">
      {/* Desktop Ambient Glow */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden hidden sm:block">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[540px] h-[340px] bg-emerald-500/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-0 right-1/4 w-[420px] h-[300px] bg-sky-500/5 blur-[110px] rounded-full" />
      </div>

      {/* Mobile-First App Shell Container */}
      <div className="relative w-full max-w-md min-h-screen bg-[#090d16] sm:my-4 sm:min-h-[calc(100vh-2rem)] sm:rounded-[2.25rem] sm:border sm:border-slate-800/80 sm:shadow-2xl sm:shadow-black/80 flex flex-col overflow-hidden">
        
        {/* Sticky Top Header */}
        <header className="sticky top-0 z-30 bg-[#090d16]/85 backdrop-blur-xl border-b border-slate-800/70 px-4 pt-4 pb-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/20">
                <span className="text-slate-950 font-black text-sm tracking-tighter">RM</span>
              </div>
              <div>
                <h1 className="text-sm font-semibold tracking-tight text-white leading-none">RinggitFlow</h1>
                <p className="text-[11px] text-slate-400 mt-0.5">Personal Ledger</p>
              </div>
            </div>

            <button
              onClick={() => triggerSync()}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-slate-900/90 hover:bg-slate-800 border border-slate-800 text-[11px] font-medium transition-all active:scale-95"
              title="Tap to pull latest data from Google Sheets"
            >
              {syncStatus === 'syncing' ? (
                <>
                  <RefreshCw className="w-3 h-3 text-sky-400 animate-spin" />
                  <span className="text-sky-300">Syncing</span>
                </>
              ) : syncStatus === 'error' ? (
                <>
                  <span className="w-2 h-2 rounded-full bg-rose-500" />
                  <span className="text-rose-300">Retry Sync</span>
                </>
              ) : (
                <>
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
                  </span>
                  <span className="text-slate-300">{webhookUrl ? 'Sheets Live' : 'Sheet Ready'}</span>
                </>
              )}
            </button>
          </div>

          <div className="mt-3 flex items-center justify-between bg-slate-900/70 border border-slate-800/80 rounded-xl px-2 py-1">
            <button
              onClick={() => setSelectedMonth((m) => shiftMonth(m, -1))}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              aria-label="Previous Month"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-semibold tracking-wide text-slate-200">
              {formatMonthLabel(selectedMonth)}
            </span>
            <button
              onClick={() => setSelectedMonth((m) => shiftMonth(m, 1))}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              aria-label="Next Month"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </header>

        {toast && (
          <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 w-[90%] max-w-[380px] animate-fade-in">
            <div className="bg-slate-900/95 backdrop-blur-xl border border-emerald-500/40 rounded-2xl px-4 py-3 shadow-2xl shadow-black/70 flex items-center gap-3">
              <div className="w-7 h-7 rounded-full bg-emerald-500/20 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-white truncate">{toast.message}</p>
                {toast.subtext && <p className="text-[11px] text-slate-400 truncate">{toast.subtext}</p>}
              </div>
            </div>
          </div>
        )}

        <main className="flex-1 overflow-y-auto px-4 pt-4 pb-28 space-y-5 scrollbar-none">
          {activeTab === 'overview' && (
            <OverviewView
              metrics={metrics}
              portfolioStats={portfolioStats}
              budgets={budgets}
              transactions={monthlyTransactions}
              selectedMonth={selectedMonth}
              onSeeAllTx={() => setActiveTab('transactions')}
              onEditBudgets={() => setActiveTab('budgets')}
              onOpenMoomoo={() => setActiveTab('invest')}
              onOpenQuickAdd={() => setIsAddModalOpen(true)}
            />
          )}

          {activeTab === 'transactions' && (
            <TransactionsView
              transactions={monthlyTransactions}
              onDelete={handleDeleteTransaction}
              onOpenQuickAdd={() => setIsAddModalOpen(true)}
            />
          )}

          {activeTab === 'budgets' && (
            <BudgetsView
              budgets={budgets}
              onUpdateBudgets={handleUpdateBudgets}
              categoryTotals={metrics.categoryTotals}
              totalBudget={metrics.totalBudget}
              totalSpent={metrics.totalSpent}
              showToast={showToast}
            />
          )}

          {activeTab === 'invest' && (
            <InvestmentsView
              investments={investments}
              onUpsert={handleUpsertInvestment}
              onDelete={handleDeleteInvestment}
              onRefreshPrices={() => triggerSync()}
              syncStatus={syncStatus}
              webhookUrl={webhookUrl}
            />
          )}

          {activeTab === 'sync' && (
            <SyncSettingsView
              webhookUrl={webhookUrl}
              setWebhookUrl={setWebhookUrl}
              secretToken={secretToken}
              setSecretToken={setSecretToken}
              syncStatus={syncStatus}
              lastSyncedAt={lastSyncedAt}
              onSyncNow={(u, t) => triggerSync(null, u, t)}
              transactions={transactions}
              onResetSample={() => {
                const fresh = buildSeedTransactions();
                setTransactions(fresh);
                setBudgets(DEFAULT_BUDGETS);
                setInvestments(DEFAULT_INVESTMENTS);
                setSelectedMonth(getCurrentMonthKey());
                showToast('Demo data restored', 'Loaded Malaysian MYR ledger & sample Moomoo stocks');
              }}
              showToast={showToast}
            />
          )}
        </main>

        {activeTab !== 'invest' && (
          <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-30 pointer-events-none w-full max-w-md flex justify-end px-5">
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="pointer-events-auto group flex items-center gap-2 bg-gradient-to-tr from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-bold px-4 py-3.5 rounded-2xl shadow-xl shadow-emerald-500/25 transition-all active:scale-95"
              aria-label="Log Transaction"
            >
              <Plus className="w-5 h-5 stroke-[2.75]" />
              <span className="text-xs tracking-tight pr-0.5">Log RM</span>
            </button>
          </div>
        )}

        <nav className="sticky bottom-0 z-30 bg-[#090d16]/95 backdrop-blur-xl border-t border-slate-800/80 px-2 py-2">
          <div className="grid grid-cols-5 gap-1">
            {[
              { id: 'overview', label: 'Overview', icon: LayoutDashboard },
              { id: 'transactions', label: 'Ledger', icon: Receipt },
              { id: 'budgets', label: 'Budgets', icon: PieChart },
              { id: 'invest', label: 'Moomoo', icon: CandlestickChart },
              { id: 'sync', label: 'Sync', icon: Cloud }
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition-all ${
                    isActive
                      ? 'text-emerald-400 bg-emerald-500/10'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
                  }`}
                >
                  <Icon className={`w-5 h-5 mb-0.5 ${isActive ? 'stroke-[2.25]' : 'stroke-[1.75]'}`} />
                  <span className="text-[10px] font-medium tracking-tight">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </nav>

        {isAddModalOpen && (
          <QuickAddModal
            onClose={() => setIsAddModalOpen(false)}
            onSave={handleAddTransaction}
          />
        )}
      </div>
    </div>
  );
}

// ============================================================================
// MOOMOO INVESTMENTS PORTFOLIO VIEW (Live Google Finance P&L in MYR)
// ============================================================================

function InvestmentsView({
  investments,
  onUpsert,
  onDelete,
  onRefreshPrices,
  syncStatus,
  webhookUrl
}) {
  const [isAdding, setIsAdding] = useState(false);
  const [ticker, setTicker] = useState('');
  const [name, setName] = useState('');
  const [shares, setShares] = useState('');
  const [avgCost, setAvgCost] = useState('');
  const [currency, setCurrency] = useState('USD');

  const portfolioSummary = useMemo(() => {
    let totalCostMYR = 0;
    let totalValueMYR = 0;

    const enriched = investments.map((pos) => {
      const fx = pos.currency === 'USD' ? Number(pos.fxRate) || 4.45 : 1;
      const costNative = Number(pos.shares) * Number(pos.avgCost);
      const valueNative = Number(pos.shares) * Number(pos.livePrice);
      const pnlNative = valueNative - costNative;
      const pnlPct = costNative > 0 ? (pnlNative / costNative) * 100 : 0;

      const costMYR = costNative * fx;
      const valueMYR = valueNative * fx;
      const pnlMYR = valueMYR - costMYR;

      totalCostMYR += costMYR;
      totalValueMYR += valueMYR;

      return {
        ...pos,
        fx,
        costNative,
        valueNative,
        pnlNative,
        pnlPct,
        costMYR,
        valueMYR,
        pnlMYR
      };
    });

    const totalPnlMYR = totalValueMYR - totalCostMYR;
    const totalPnlPct = totalCostMYR > 0 ? (totalPnlMYR / totalCostMYR) * 100 : 0;

    return { enriched, totalCostMYR, totalValueMYR, totalPnlMYR, totalPnlPct };
  }, [investments]);

  const handleSavePosition = (e) => {
    e.preventDefault();
    if (!ticker.trim() || !shares || !avgCost) return;

    onUpsert({
      ticker: ticker.trim().toUpperCase(),
      name: name.trim() || ticker.trim().toUpperCase(),
      shares: parseFloat(shares),
      avgCost: parseFloat(avgCost),
      currency
    });

    setTicker('');
    setName('');
    setShares('');
    setAvgCost('');
    setIsAdding(false);
  };

  const isPositive = portfolioSummary.totalPnlMYR >= 0;

  return (
    <div className="space-y-4">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-[#0f172a] to-slate-950 border border-slate-800/90 p-5 shadow-xl">
        <div className="absolute -right-8 -top-8 w-36 h-36 bg-sky-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-orange-400">
                Moomoo Portfolio
              </span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                MYR
              </span>
            </div>
            <h2 className="text-3xl font-bold tracking-tight text-white tabular-nums mt-1">
              {formatRM(portfolioSummary.totalValueMYR)}
            </h2>
          </div>

          <button
            onClick={onRefreshPrices}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-[11px] font-semibold text-emerald-400 transition-colors"
            title="Pull live GOOGLEFINANCE() quotes from Sheets"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${syncStatus === 'syncing' ? 'animate-spin' : ''}`} />
            <span>Live Quotes</span>
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5 mt-4">
          <div className="rounded-2xl bg-slate-950/70 border border-slate-800/80 p-3">
            <p className="text-[11px] text-slate-400">Total Cost Basis</p>
            <p className="text-xs font-bold text-slate-100 tabular-nums mt-0.5">
              {formatRM(portfolioSummary.totalCostMYR)}
            </p>
          </div>

          <div className="rounded-2xl bg-slate-950/70 border border-slate-800/80 p-3">
            <p className="text-[11px] text-slate-400">Total Gain / Loss</p>
            <div className="flex items-center gap-1 mt-0.5">
              {isPositive ? (
                <TrendingUp className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              ) : (
                <TrendingDown className="w-3.5 h-3.5 text-rose-400 shrink-0" />
              )}
              <p
                className={`text-xs font-bold tabular-nums truncate ${
                  isPositive ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {formatRM(portfolioSummary.totalPnlMYR, true)} ({isPositive ? '+' : ''}
                {portfolioSummary.totalPnlPct.toFixed(2)}%)
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
          Holdings ({portfolioSummary.enriched.length})
        </h3>
        <button
          onClick={() => setIsAdding((v) => !v)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition-colors"
        >
          {isAdding ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
          <span>{isAdding ? 'Cancel' : 'Add Moomoo Buy'}</span>
        </button>
      </div>

      {isAdding && (
        <form
          onSubmit={handleSavePosition}
          className="rounded-3xl bg-slate-900/90 border border-emerald-500/40 p-4 space-y-3 shadow-xl"
        >
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-semibold text-white">Log Moomoo Buy / Position</h4>
            <div className="flex bg-slate-950 p-0.5 rounded-lg border border-slate-800">
              {['USD', 'MYR'].map((curr) => (
                <button
                  key={curr}
                  type="button"
                  onClick={() => setCurrency(curr)}
                  className={`px-2.5 py-1 rounded-md text-[10px] font-bold transition-colors ${
                    currency === curr
                      ? 'bg-emerald-500 text-slate-950'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {curr}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1">
                Google Finance Ticker
              </label>
              <input
                type="text"
                required
                value={ticker}
                onChange={(e) => setTicker(e.target.value)}
                placeholder={currency === 'USD' ? 'NASDAQ:AAPL' : 'KLSE:1155'}
                className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl px-3 py-2 text-xs text-white font-mono placeholder-slate-600 outline-none"
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1">
                Asset Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={currency === 'USD' ? 'Apple Inc.' : 'Maybank'}
                className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1">
                Shares / Units
              </label>
              <input
                type="number"
                step="any"
                min="0.0001"
                required
                value={shares}
                onChange={(e) => setShares(e.target.value)}
                placeholder="e.g., 2.5"
                className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl px-3 py-2 text-xs text-white tabular-nums placeholder-slate-600 outline-none"
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1">
                Avg Cost ({currency})
              </label>
              <input
                type="number"
                step="any"
                min="0.0001"
                required
                value={avgCost}
                onChange={(e) => setAvgCost(e.target.value)}
                placeholder={currency === 'USD' ? 'e.g., 185.50' : 'e.g., 9.90'}
                className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl px-3 py-2 text-xs text-white tabular-nums placeholder-slate-600 outline-none"
              />
            </div>
          </div>

          <p className="text-[10px] text-slate-400">
            Tip: Use prefixes like <code className="text-emerald-400">NASDAQ:NVDA</code>,{' '}
            <code className="text-emerald-400">NYSEARCA:VOO</code>, or Bursa codes like{' '}
            <code className="text-emerald-400">KLSE:1155</code> so Google Sheets auto-fetches daily prices.
          </p>

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition-colors"
          >
            Save Position & Fetch Live Price
          </button>
        </form>
      )}

      <div className="space-y-3">
        {portfolioSummary.enriched.map((pos) => {
          const gain = pos.pnlMYR >= 0;
          const symbol = pos.currency === 'USD' ? '$' : 'RM ';

          return (
            <div
              key={pos.id}
              className="rounded-2xl bg-slate-900/70 border border-slate-800/80 p-4 space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold font-mono text-white">
                      {pos.ticker.includes(':') ? pos.ticker.split(':')[1] : pos.ticker}
                    </span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 font-mono">
                      {pos.currency}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5">{pos.name}</p>
                </div>

                <div className="flex items-center gap-2">
                  <div className="text-right">
                    <p className="text-xs font-bold text-white tabular-nums">
                      {formatRM(pos.valueMYR)}
                    </p>
                    <p
                      className={`text-[11px] font-semibold tabular-nums ${
                        gain ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {formatRM(pos.pnlMYR, true)} ({gain ? '+' : ''}
                      {pos.pnlPct.toFixed(2)}%)
                    </p>
                  </div>

                  <button
                    onClick={() => onDelete(pos.id)}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                    title="Remove holding"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-2.5 border-t border-slate-800/70 text-[11px]">
                <div>
                  <span className="text-slate-500 block text-[10px]">Shares</span>
                  <span className="text-slate-200 font-semibold tabular-nums">
                    {Number(pos.shares).toLocaleString()}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Avg Cost</span>
                  <span className="text-slate-200 font-semibold tabular-nums">
                    {symbol}
                    {Number(pos.avgCost).toFixed(2)}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-slate-500 block text-[10px]">Live Price</span>
                  <span className="text-emerald-300 font-semibold tabular-nums">
                    {symbol}
                    {Number(pos.livePrice).toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {!webhookUrl && (
        <div className="rounded-2xl bg-amber-500/10 border border-amber-500/30 p-3 text-[11px] text-amber-200/90">
          Connect your Google Apps Script URL in the <strong>Sync</strong> tab so Google Sheets automatically refreshes your Moomoo tickers and USD/MYR rate daily via <code className="text-amber-300">=GOOGLEFINANCE()</code>.
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 1. OVERVIEW VIEW
// ============================================================================

function OverviewView({
  metrics,
  portfolioStats,
  budgets,
  transactions,
  selectedMonth,
  onSeeAllTx,
  onEditBudgets,
  onOpenMoomoo,
  onOpenQuickAdd
}) {
  const { totalIncome, totalSpent, totalBudget, budgetRemaining, netCashFlow, burnPct, categoryTotals } = metrics;
  const combinedNetWorth = netCashFlow + portfolioStats.valueMYR;
  const portfolioGain = portfolioStats.pnlMYR >= 0;

  const burnColor =
    burnPct >= 95 ? 'bg-rose-500' : burnPct >= 75 ? 'bg-amber-400' : 'bg-emerald-400';
  const burnTextColor =
    burnPct >= 95 ? 'text-rose-400' : burnPct >= 75 ? 'text-amber-400' : 'text-emerald-400';

  return (
    <div className="space-y-5">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-[#0f172a] to-slate-950 border border-slate-800/90 p-5 shadow-xl">
        <div className="absolute -right-10 -top-10 w-36 h-36 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="flex items-start justify-between">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
              Net Cash Flow
            </p>
            <h2 className={`text-3xl font-bold tracking-tight tabular-nums mt-1 ${netCashFlow >= 0 ? 'text-white' : 'text-rose-400'}`}>
              {formatRM(netCashFlow, netCashFlow < 0)}
            </h2>
          </div>

          <div className="text-right">
            <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
              Budget Left
            </p>
            <p className={`text-sm font-bold tabular-nums mt-1 ${budgetRemaining >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              {formatRM(budgetRemaining)}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 mt-4">
          <div className="rounded-2xl bg-slate-950/70 border border-slate-800/80 p-3 flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/15 flex items-center justify-center text-emerald-400 shrink-0">
              <ArrowDownRight className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] text-slate-400">Income</p>
              <p className="text-xs font-bold text-slate-100 tabular-nums truncate">
                {formatRM(totalIncome)}
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-slate-950/70 border border-slate-800/80 p-3 flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-rose-500/15 flex items-center justify-center text-rose-400 shrink-0">
              <ArrowUpRight className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] text-slate-400">Total Spent</p>
              <p className="text-xs font-bold text-slate-100 tabular-nums truncate">
                {formatRM(totalSpent)}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-4 pt-3.5 border-t border-slate-800/80">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-slate-400 font-medium">Monthly Budget Burn</span>
            <span className={`font-bold tabular-nums ${burnTextColor}`}>
              {burnPct}% <span className="text-slate-500 font-normal">of {formatRM(totalBudget)}</span>
            </span>
          </div>
          <div className="h-2 w-full bg-slate-800/90 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${burnColor}`}
              style={{ width: `${burnPct}%` }}
            />
          </div>
        </div>
      </section>

      <button
        type="button"
        onClick={onOpenMoomoo}
        className="w-full text-left rounded-3xl bg-slate-900/70 hover:bg-slate-900 border border-slate-800/90 p-4 transition-all flex items-center justify-between gap-3 group"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-2xl bg-orange-500/15 text-orange-400 flex items-center justify-center shrink-0">
            <CandlestickChart className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Net Worth + Moomoo
              </span>
            </div>
            <p className="text-base font-bold text-white tabular-nums mt-0.5 truncate">
              {formatRM(combinedNetWorth)}
            </p>
            <p className="text-[11px] text-slate-400 tabular-nums truncate">
              Moomoo: <span className="text-slate-200 font-semibold">{formatRM(portfolioStats.valueMYR)}</span>
            </p>
          </div>
        </div>

        <div className="text-right shrink-0">
          <span
            className={`inline-flex items-center gap-1 text-xs font-bold tabular-nums px-2.5 py-1 rounded-xl ${
              portfolioGain
                ? 'bg-emerald-500/15 text-emerald-400'
                : 'bg-rose-500/15 text-rose-400'
            }`}
          >
            {portfolioGain ? (
              <TrendingUp className="w-3.5 h-3.5" />
            ) : (
              <TrendingDown className="w-3.5 h-3.5" />
            )}
            {portfolioGain ? '+' : ''}
            {portfolioStats.pnlPct.toFixed(1)}%
          </span>
          <p className="text-[10px] text-slate-400 mt-1 group-hover:text-emerald-400 transition-colors">
            View holdings →
          </p>
        </div>
      </button>

      <SpendingDonutCard
        categoryTotals={categoryTotals}
        totalSpent={totalSpent}
      />

      <DailyTrendCard
        transactions={transactions}
        selectedMonth={selectedMonth}
      />

      <section className="rounded-3xl bg-slate-900/60 border border-slate-800/80 p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
            Budget Pulse
          </h3>
          <button
            onClick={onEditBudgets}
            className="text-xs font-medium text-emerald-400 hover:text-emerald-300"
          >
            Manage all
          </button>
        </div>

        <div className="space-y-3.5">
          {CATEGORIES.filter((c) => c.type === 'expense')
            .slice(0, 4)
            .map((cat) => {
              const spent = categoryTotals[cat.id] || 0;
              const limit = budgets[cat.id] || 1;
              const pct = Math.min(100, Math.round((spent / limit) * 100));
              const barTone =
                pct >= 95 ? 'bg-rose-500' : pct >= 75 ? 'bg-amber-400' : 'bg-emerald-400';

              return (
                <div key={cat.id}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-medium text-slate-200 flex items-center gap-1.5">
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: cat.color }}
                      />
                      {cat.name}
                    </span>
                    <span className="tabular-nums text-slate-300 font-medium">
                      {formatRM(spent)}{' '}
                      <span className="text-slate-500">/ {limit}</span>
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${barTone}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
        </div>
      </section>

      <section className="rounded-3xl bg-slate-900/60 border border-slate-800/80 p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
            Recent Activity
          </h3>
          <button
            onClick={onSeeAllTx}
            className="text-xs font-medium text-emerald-400 hover:text-emerald-300"
          >
            See all ({transactions.length})
          </button>
        </div>

        {transactions.length === 0 ? (
          <div className="text-center py-6">
            <p className="text-xs text-slate-400">No transactions recorded for this month.</p>
            <button
              onClick={onOpenQuickAdd}
              className="mt-2 text-xs font-semibold text-emerald-400 hover:underline"
            >
              + Log your first RM entry
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-800/70">
            {transactions.slice(0, 5).map((tx) => (
              <TransactionRow key={tx.id} tx={tx} compact />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

// ============================================================================
// INTERACTIVE SVG DONUT CHART COMPONENT
// ============================================================================

function SpendingDonutCard({ categoryTotals, totalSpent }) {
  const [activeCatId, setActiveCatId] = useState(null);

  const segments = useMemo(() => {
    if (totalSpent <= 0) return [];
    const radius = 54;
    const circumference = 2 * Math.PI * radius;
    let cumulativePercent = 0;

    return CATEGORIES.filter((c) => c.type === 'expense')
      .map((cat) => {
        const amount = categoryTotals[cat.id] || 0;
        const percent = amount / totalSpent;
        const strokeDasharray = `${percent * circumference} ${circumference}`;
        const strokeDashoffset = -cumulativePercent * circumference;
        cumulativePercent += percent;
        return {
          ...cat,
          amount,
          percent,
          pctLabel: Math.round(percent * 100),
          strokeDasharray,
          strokeDashoffset
        };
      })
      .filter((s) => s.amount > 0)
      .sort((a, b) => b.amount - a.amount);
  }, [categoryTotals, totalSpent]);

  const activeSegment = segments.find((s) => s.id === activeCatId) || null;

  return (
    <section className="rounded-3xl bg-slate-900/60 border border-slate-800/80 p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
          Spending Breakdown
        </h3>
        {activeSegment && (
          <button
            onClick={() => setActiveCatId(null)}
            className="text-[11px] text-slate-400 hover:text-white"
          >
            Reset view
          </button>
        )}
      </div>

      {segments.length === 0 ? (
        <div className="py-8 text-center text-xs text-slate-500">
          Log an expense to visualize category distribution
        </div>
      ) : (
        <div className="flex items-center gap-4">
          <div className="relative w-36 h-36 shrink-0 flex items-center justify-center">
            <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90">
              <circle
                cx="70"
                cy="70"
                r="54"
                fill="transparent"
                stroke="#1e293b"
                strokeWidth="15"
              />
              {segments.map((seg) => {
                const isSelected = activeCatId === seg.id;
                const isDimmed = activeCatId && !isSelected;
                return (
                  <circle
                    key={seg.id}
                    cx="70"
                    cy="70"
                    r="54"
                    fill="transparent"
                    stroke={seg.color}
                    strokeWidth={isSelected ? '19' : '15'}
                    strokeDasharray={seg.strokeDasharray}
                    strokeDashoffset={seg.strokeDashoffset}
                    strokeLinecap="butt"
                    className="cursor-pointer transition-all duration-300"
                    style={{ opacity: isDimmed ? 0.3 : 1 }}
                    onMouseEnter={() => setActiveCatId(seg.id)}
                    onClick={() => setActiveCatId(isSelected ? null : seg.id)}
                  />
                );
              })}
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-3">
              <span className="text-[10px] uppercase tracking-wider text-slate-400 truncate max-w-[84px]">
                {activeSegment ? activeSegment.name.split(' ')[0] : 'Total'}
              </span>
              <span className="text-xs font-bold text-white tabular-nums mt-0.5">
                {formatRM(activeSegment ? activeSegment.amount : totalSpent).replace('RM ', 'RM')}
              </span>
              {activeSegment && (
                <span className="text-[10px] font-semibold text-emerald-400 tabular-nums">
                  {activeSegment.pctLabel}%
                </span>
              )}
            </div>
          </div>

          <div className="flex-1 space-y-1.5 max-h-36 overflow-y-auto pr-1">
            {segments.map((seg) => {
              const isSelected = activeCatId === seg.id;
              return (
                <button
                  key={seg.id}
                  onClick={() => setActiveCatId(isSelected ? null : seg.id)}
                  className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-left transition-all border ${
                    isSelected
                      ? 'bg-slate-800 border-slate-600'
                      : 'bg-slate-950/50 border-transparent hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: seg.color }}
                    />
                    <span className="text-[11px] font-medium text-slate-200 truncate">
                      {seg.name}
                    </span>
                  </div>
                  <span className="text-[11px] font-semibold text-slate-300 tabular-nums ml-1">
                    {seg.pctLabel}%
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}

// ============================================================================
// DAILY SPENDING TREND SPARKLINE CARD
// ============================================================================

function DailyTrendCard({ transactions, selectedMonth }) {
  const dailyData = useMemo(() => {
    const [y, m] = selectedMonth.split('-').map(Number);
    const daysInMonth = new Date(y, m, 0).getDate();
    const buckets = Array.from({ length: daysInMonth }, (_, i) => ({
      day: i + 1,
      spent: 0
    }));

    transactions.forEach((tx) => {
      if (tx.type === 'expense') {
        const dayNum = Number(tx.date.split('-')[2]);
        if (dayNum >= 1 && dayNum <= daysInMonth) {
          buckets[dayNum - 1].spent += Number(tx.amount);
        }
      }
    });

    const maxSpent = Math.max(...buckets.map((b) => b.spent), 1);
    const activeDays = buckets.filter((b) => b.spent > 0).length;
    const total = buckets.reduce((acc, b) => acc + b.spent, 0);
    const avgDaily = activeDays > 0 ? total / activeDays : 0;

    return { buckets, maxSpent, avgDaily };
  }, [transactions, selectedMonth]);

  return (
    <section className="rounded-3xl bg-slate-900/60 border border-slate-800/80 p-4">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
            Daily Spend Pace
          </h3>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Avg active day:{' '}
            <span className="text-slate-200 font-semibold tabular-nums">
              {formatRM(dailyData.avgDaily)}
            </span>
          </p>
        </div>
        <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 font-medium">
          1st – {dailyData.buckets.length}th
        </span>
      </div>

      <div className="h-20 flex items-end gap-[3px] pt-2">
        {dailyData.buckets.map((b) => {
          const heightPct = b.spent > 0 ? Math.max(12, Math.round((b.spent / dailyData.maxSpent) * 100)) : 4;
          return (
            <div
              key={b.day}
              className="flex-1 h-full flex items-end group relative"
              title={`Day ${b.day}: ${formatRM(b.spent)}`}
            >
              <div
                className={`w-full rounded-t-sm transition-all duration-300 ${
                  b.spent > 0
                    ? 'bg-emerald-400/80 group-hover:bg-emerald-300'
                    : 'bg-slate-800/70'
                }`}
                style={{ height: `${heightPct}%` }}
              />
            </div>
          );
        })}
      </div>
    </section>
  );
}

// ============================================================================
// 2. SEARCHABLE & FILTERABLE TRANSACTIONS LEDGER VIEW
// ============================================================================

function TransactionsView({ transactions, onDelete, onOpenQuickAdd }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const filtered = useMemo(() => {
    return transactions.filter((tx) => {
      if (typeFilter !== 'all' && tx.type !== typeFilter) return false;
      if (categoryFilter !== 'all' && tx.category !== categoryFilter) return false;
      if (searchQuery.trim() !== '') {
        const q = searchQuery.toLowerCase();
        const catName = CATEGORIES.find((c) => c.id === tx.category)?.name.toLowerCase() || '';
        const matchMerchant = tx.merchant.toLowerCase().includes(q);
        const matchMethod = tx.paymentMethod.toLowerCase().includes(q);
        if (!matchMerchant && !catName.includes(q) && !matchMethod) return false;
      }
      return true;
    });
  }, [transactions, typeFilter, categoryFilter, searchQuery]);

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search merchant, DuitNow, GrabPay..."
          className="w-full bg-slate-900/90 border border-slate-800 focus:border-emerald-500/60 rounded-2xl pl-10 pr-9 py-2.5 text-xs text-white placeholder-slate-500 outline-none transition-colors"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      <div className="flex items-center gap-2">
        {[
          { id: 'all', label: 'All Entries' },
          { id: 'expense', label: 'Expenses' },
          { id: 'income', label: 'Income' }
        ].map((pill) => (
          <button
            key={pill.id}
            onClick={() => setTypeFilter(pill.id)}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
              typeFilter === pill.id
                ? 'bg-emerald-500 text-slate-950 font-semibold'
                : 'bg-slate-900 text-slate-300 border border-slate-800 hover:bg-slate-800'
            }`}
          >
            {pill.label}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
        <button
          onClick={() => setCategoryFilter('all')}
          className={`shrink-0 px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-all ${
            categoryFilter === 'all'
              ? 'bg-slate-800 text-white border-slate-600'
              : 'bg-slate-950/60 text-slate-400 border-slate-800/80 hover:text-slate-200'
          }`}
        >
          All Categories
        </button>
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setCategoryFilter(categoryFilter === cat.id ? 'all' : cat.id)}
            className={`shrink-0 px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-all ${
              categoryFilter === cat.id
                ? `${cat.bg} ${cat.text} ${cat.border}`
                : 'bg-slate-950/60 text-slate-400 border-slate-800/80 hover:text-slate-200'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      <div className="rounded-3xl bg-slate-900/60 border border-slate-800/80 px-4 py-1 divide-y divide-slate-800/70">
        {filtered.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-xs text-slate-400">No matching transactions found.</p>
            <button
              onClick={onOpenQuickAdd}
              className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 hover:underline"
            >
              <Plus className="w-3.5 h-3.5" /> Add new entry
            </button>
          </div>
        ) : (
          filtered.map((tx) => (
            <TransactionRow key={tx.id} tx={tx} onDelete={onDelete} />
          ))
        )}
      </div>
    </div>
  );
}

function TransactionRow({ tx, onDelete, compact = false }) {
  const cat = CATEGORIES.find((c) => c.id === tx.category) || CATEGORIES[0];
  const Icon = cat.icon;
  const isIncome = tx.type === 'income';

  const formattedDate = new Date(tx.date + 'T00:00:00').toLocaleDateString('en-MY', {
    day: 'numeric',
    month: 'short'
  });

  return (
    <div className="py-3 flex items-center justify-between gap-3 group">
      <div className="flex items-center gap-3 min-w-0">
        <div className={`w-10 h-10 rounded-2xl ${cat.bg} ${cat.text} flex items-center justify-center shrink-0`}>
          <Icon className="w-4 h-4" />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-semibold text-slate-100 truncate">{tx.merchant}</p>
          <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mt-0.5">
            <span>{formattedDate}</span>
            <span>•</span>
            <span className="truncate">{tx.paymentMethod}</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <div className="text-right">
          <p
            className={`text-xs font-bold tabular-nums ${
              isIncome ? 'text-emerald-400' : 'text-slate-100'
            }`}
          >
            {isIncome ? '+' : '-'}
            {formatRM(tx.amount)}
          </p>
          {!compact && (
            <p className="text-[10px] text-slate-500">{cat.name}</p>
          )}
        </div>

        {onDelete && (
          <button
            onClick={() => onDelete(tx.id)}
            className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
            title="Delete entry"
            aria-label="Delete transaction"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// 3. CATEGORY BUDGETS VIEW
// ============================================================================

function BudgetsView({ budgets, onUpdateBudgets, categoryTotals, totalBudget, totalSpent, showToast }) {
  const [editingCat, setEditingCat] = useState(null);
  const [draftAmount, setDraftAmount] = useState('');

  const startEdit = (catId) => {
    setEditingCat(catId);
    setDraftAmount(String(budgets[catId] || 0));
  };

  const commitEdit = (catId) => {
    const parsed = Math.max(0, Number(draftAmount) || 0);
    const next = { ...budgets, [catId]: parsed };
    onUpdateBudgets(next);
    setEditingCat(null);
    showToast('Budget limit updated', `Set monthly cap to ${formatRM(parsed)}`);
  };

  const overallPct = totalBudget > 0 ? Math.min(100, Math.round((totalSpent / totalBudget) * 100)) : 0;

  return (
    <div className="space-y-4">
      <div className="rounded-3xl bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800 p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-slate-400 font-medium">
              Total Monthly Cap
            </p>
            <h2 className="text-2xl font-bold text-white tabular-nums mt-0.5">
              {formatRM(totalBudget)}
            </h2>
          </div>
          <div className="text-right">
            <p className="text-[11px] text-slate-400">Utilized</p>
            <p className="text-sm font-bold text-emerald-400 tabular-nums mt-0.5">
              {formatRM(totalSpent)} ({overallPct}%)
            </p>
          </div>
        </div>
        <p className="text-[11px] text-slate-400 mt-2">
          Tap the edit icon on any category below to adjust your monthly RM target.
        </p>
      </div>

      <div className="space-y-3">
        {CATEGORIES.filter((c) => c.type === 'expense').map((cat) => {
          const Icon = cat.icon;
          const spent = categoryTotals[cat.id] || 0;
          const limit = budgets[cat.id] || 0;
          const rawPct = limit > 0 ? Math.round((spent / limit) * 100) : 0;
          const clampedPct = Math.min(100, rawPct);
          const remaining = limit - spent;

          let barColor = 'bg-emerald-400';
          let badgeStyle = 'bg-emerald-500/15 text-emerald-400';
          if (rawPct >= 95) {
            barColor = 'bg-rose-500';
            badgeStyle = 'bg-rose-500/15 text-rose-400';
          } else if (rawPct >= 75) {
            barColor = 'bg-amber-400';
            badgeStyle = 'bg-amber-500/15 text-amber-400';
          }

          const isEditing = editingCat === cat.id;

          return (
            <div
              key={cat.id}
              className="rounded-2xl bg-slate-900/70 border border-slate-800/80 p-4 transition-all"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-xl ${cat.bg} ${cat.text} flex items-center justify-center`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-white">{cat.name}</h4>
                    <p className="text-[11px] text-slate-400 tabular-nums mt-0.5">
                      {remaining >= 0
                        ? `${formatRM(remaining)} left`
                        : `${formatRM(Math.abs(remaining))} over limit`}
                    </p>
                  </div>
                </div>

                {isEditing ? (
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs text-slate-400 font-semibold">RM</span>
                    <input
                      type="number"
                      value={draftAmount}
                      onChange={(e) => setDraftAmount(e.target.value)}
                      autoFocus
                      className="w-20 bg-slate-950 border border-emerald-500 rounded-lg px-2 py-1 text-xs font-bold text-white tabular-nums outline-none"
                    />
                    <button
                      onClick={() => commitEdit(cat.id)}
                      className="p-1.5 rounded-lg bg-emerald-500 text-slate-950 hover:bg-emerald-400"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full tabular-nums ${badgeStyle}`}>
                      {rawPct}%
                    </span>
                    <button
                      onClick={() => startEdit(cat.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                      title="Edit monthly budget"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>

              <div className="mt-3">
                <div className="flex justify-between text-[11px] tabular-nums mb-1.5">
                  <span className="text-slate-300 font-medium">{formatRM(spent)} spent</span>
                  <span className="text-slate-400">Cap: {formatRM(limit)}</span>
                </div>
                <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                    style={{ width: `${clampedPct}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================================
// 4. GOOGLE SHEETS SYNC & EXPORT VIEW
// ============================================================================

function SyncSettingsView({
  webhookUrl,
  setWebhookUrl,
  secretToken,
  setSecretToken,
  syncStatus,
  lastSyncedAt,
  onSyncNow,
  transactions,
  onResetSample,
  showToast
}) {
  const [urlInput, setUrlInput] = useState(webhookUrl);
  const [tokenInput, setTokenInput] = useState(secretToken);

  const handleSaveWebhook = (e) => {
    e.preventDefault();
    const cleanUrl = urlInput.trim();
    const cleanToken = tokenInput.trim();
    setWebhookUrl(cleanUrl);
    setSecretToken(cleanToken);
    onSyncNow(cleanUrl, cleanToken);
    showToast(
      'Two-Way Sync Configured',
      cleanUrl ? 'Pulling ledger & budgets from Google Sheets...' : 'Switched to local demo storage'
    );
  };

  const handleExportCSV = () => {
    const headers = ['Date', 'Type', 'Category', 'Merchant', 'PaymentMethod', 'Amount_MYR'];
    const rows = transactions.map((tx) => {
      const catName = CATEGORIES.find((c) => c.id === tx.category)?.name || tx.category;
      return [
        tx.date,
        tx.type === 'income' ? 'Income' : 'Expense',
        `"${catName}"`,
        `"${tx.merchant.replace(/"/g, '""')}"`,
        `"${tx.paymentMethod}"`,
        Number(tx.amount).toFixed(2)
      ].join(',');
    });

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `RinggitFlow_Ledger_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('CSV Downloaded', 'Ready to import into Google Sheets');
  };

  return (
    <div className="space-y-4">
      <div className="rounded-3xl bg-slate-900/70 border border-slate-800 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center">
              <Cloud className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">Google Sheets Bridge</h3>
              <p className="text-[11px] text-slate-400">
                {webhookUrl ? 'Connected to Apps Script Endpoint' : 'Optimistic Local Mode (Demo)'}
              </p>
            </div>
          </div>

          <button
            onClick={() => onSyncNow()}
            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-emerald-400 transition-colors"
          >
            {syncStatus === 'syncing' ? 'Syncing...' : 'Sync Now'}
          </button>
        </div>

        <div className="mt-3 pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
          <span>Last sync checkpoint: {lastSyncedAt}</span>
          <span className="text-slate-300 font-medium">{transactions.length} rows cached</span>
        </div>
      </div>

      <form onSubmit={handleSaveWebhook} className="rounded-3xl bg-slate-900/70 border border-slate-800 p-4 space-y-3">
        <div>
          <label className="block text-xs font-semibold text-slate-200">
            Google Apps Script Web App URL
          </label>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Paste your deployed <code className="text-emerald-400">/exec</code> URL from <code className="text-slate-300">Code.gs</code> to enable full two-way sync across devices.
          </p>
        </div>

        <input
          type="url"
          value={urlInput}
          onChange={(e) => setUrlInput(e.target.value)}
          placeholder="https://script.google.com/macros/s/.../exec"
          className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl px-3 py-2.5 text-xs text-white placeholder-slate-600 outline-none"
        />

        <div>
          <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-200 mb-1">
            <KeyRound className="w-3.5 h-3.5 text-emerald-400" />
            Secret API Token
          </label>
          <input
            type="text"
            value={tokenInput}
            onChange={(e) => setTokenInput(e.target.value)}
            placeholder="ringgitflow-2026"
            className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl px-3 py-2.5 text-xs text-white font-mono placeholder-slate-600 outline-none"
          />
          <p className="text-[10px] text-slate-500 mt-1 flex items-center gap-1">
            <ShieldCheck className="w-3 h-3 text-emerald-500/80 shrink-0" />
            Must match <code className="text-slate-300">SECRET_TOKEN</code> at the top of your <code className="text-slate-300">Code.gs</code> file.
          </p>
        </div>

        <button
          type="submit"
          className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs py-2.5 rounded-xl transition-colors"
        >
          Save & Connect Two-Way Sync
        </button>
      </form>

      <div className="rounded-3xl bg-slate-900/70 border border-slate-800 p-4">
        <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
          Auto-Created Google Sheet Schema
        </h4>
        <div className="flex flex-wrap gap-1.5">
          {['ID', 'Date', 'Type', 'Category', 'Merchant', 'PaymentMethod', 'Amount_MYR'].map((col) => (
            <span
              key={col}
              className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-[11px] font-mono text-emerald-300"
            >
              {col}
            </span>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <button
          onClick={handleExportCSV}
          className="flex items-center justify-center gap-2 py-3 px-3 rounded-2xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-semibold text-slate-200 transition-colors"
        >
          <Download className="w-4 h-4 text-emerald-400" />
          Export CSV
        </button>

        <button
          onClick={onResetSample}
          className="flex items-center justify-center gap-2 py-3 px-3 rounded-2xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-semibold text-slate-200 transition-colors"
        >
          <RotateCcw className="w-4 h-4 text-amber-400" />
          Reset Demo
        </button>
      </div>
    </div>
  );
}

// ============================================================================
// 5. INSTANT EXPENSE & INCOME LOGGING MODAL/DRAWER
// ============================================================================

function QuickAddModal({ onClose, onSave }) {
  const [type, setType] = useState('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('food');
  const [merchant, setMerchant] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [paymentMethod, setPaymentMethod] = useState('DuitNow QR');

  const handleTypeSwitch = (nextType) => {
    setType(nextType);
    if (nextType === 'income') {
      setCategory('income');
    } else if (category === 'income') {
      setCategory('food');
    }
  };

  const handleQuickAddAmount = (increment) => {
    const current = parseFloat(amount) || 0;
    setAmount((current + increment).toFixed(2));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const numericAmount = parseFloat(amount);
    if (!numericAmount || numericAmount <= 0) return;

    const selectedCatObj = CATEGORIES.find((c) => c.id === category);
    onSave({
      type,
      amount: numericAmount,
      category,
      merchant: merchant.trim() || selectedCatObj?.name || 'Quick Entry',
      date,
      paymentMethod
    });
  };

  const visibleCategories = CATEGORIES.filter((c) =>
    type === 'income' ? c.type === 'income' : c.type === 'expense'
  );

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4">
      <div className="w-full max-w-md bg-[#0d1320] border-t sm:border border-slate-800 rounded-t-[2rem] sm:rounded-[2rem] p-5 shadow-2xl animate-slide-up max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800">
            <button
              type="button"
              onClick={() => handleTypeSwitch('expense')}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                type === 'expense'
                  ? 'bg-rose-500 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Expense
            </button>
            <button
              type="button"
              onClick={() => handleTypeSwitch('income')}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                type === 'income'
                  ? 'bg-emerald-500 text-slate-950 shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Income
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full bg-slate-900 text-slate-400 hover:text-white"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="rounded-2xl bg-slate-950/90 border border-slate-800 focus-within:border-emerald-500/70 p-4 text-center">
            <label className="block text-[10px] uppercase tracking-widest text-slate-400 mb-1">
              Amount (MYR)
            </label>
            <div className="flex items-center justify-center gap-1.5">
              <span className="text-xl font-bold text-slate-400">RM</span>
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                autoFocus
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="w-40 bg-transparent text-3xl font-extrabold text-white tabular-nums text-center outline-none placeholder-slate-700"
              />
            </div>

            <div className="flex items-center justify-center gap-2 mt-3">
              {[5, 10, 20, 50].map((inc) => (
                <button
                  key={inc}
                  type="button"
                  onClick={() => handleQuickAddAmount(inc)}
                  className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[11px] font-semibold text-emerald-400 tabular-nums transition-transform active:scale-95"
                >
                  +RM {inc}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
              Category
            </label>
            <div className="grid grid-cols-2 gap-2">
              {visibleCategories.map((cat) => {
                const Icon = cat.icon;
                const isSelected = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-left transition-all ${
                      isSelected
                        ? `${cat.bg} ${cat.border} text-white`
                        : 'bg-slate-900/60 border-slate-800/80 text-slate-300 hover:bg-slate-800/70'
                    }`}
                  >
                    <Icon className={`w-4 h-4 shrink-0 ${cat.text}`} />
                    <span className="text-xs font-medium truncate">{cat.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-5 gap-2.5">
            <div className="col-span-3">
              <label className="block text-[11px] font-medium text-slate-400 mb-1">
                Merchant / Note
              </label>
              <input
                type="text"
                value={merchant}
                onChange={(e) => setMerchant(e.target.value)}
                placeholder={type === 'income' ? 'e.g., Allowance, Freelance' : 'e.g., Zus Coffee, Petronas'}
                className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 outline-none"
              />
            </div>

            <div className="col-span-2">
              <label className="block text-[11px] font-medium text-slate-400 mb-1">
                Date
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl px-2.5 py-2 text-xs text-white outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-slate-400 mb-1.5">
              Payment Method
            </label>
            <div className="grid grid-cols-4 gap-1.5">
              {PAYMENT_METHODS.map((pm) => {
                const Icon = pm.icon;
                const active = paymentMethod === pm.id;
                return (
                  <button
                    key={pm.id}
                    type="button"
                    onClick={() => setPaymentMethod(pm.id)}
                    className={`flex flex-col items-center justify-center py-2 px-1 rounded-xl border text-[10px] font-medium transition-all ${
                      active
                        ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-300'
                        : 'bg-slate-950/70 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 mb-1" />
                    <span className="truncate max-w-full">{pm.id}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            disabled={!amount || parseFloat(amount) <= 0}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 disabled:opacity-40 disabled:pointer-events-none text-slate-950 font-bold text-sm shadow-lg shadow-emerald-500/20 transition-all active:scale-[0.99]"
          >
            Save {type === 'income' ? 'Income' : 'Expense'}
          </button>
        </form>
      </div>
    </div>
  );
}
