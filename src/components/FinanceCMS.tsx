import React, { useState, useEffect } from "react";
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Calendar, 
  Plus, 
  Trash2, 
  Edit, 
  FileText, 
  Download, 
  Filter, 
  Search, 
  CheckCircle, 
  AlertCircle, 
  Briefcase, 
  Layers, 
  ChevronDown, 
  X,
  CreditCard,
  Building,
  RefreshCw
} from "lucide-react";

interface CashflowTx {
  id: string;
  date: string;
  type: "income" | "expense";
  category: string;
  description: string;
  amount: number;
  created_at: string;
}

interface FinanceCMSProps {
  lang: "id" | "en";
}

export default function FinanceCMS({ lang }: FinanceCMSProps) {
  const [transactions, setTransactions] = useState<CashflowTx[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Filters
  const [filterType, setFilterType] = useState<"all" | "income" | "expense">("all");
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMonth, setSelectedMonth] = useState<string>("all"); // "YYYY-MM" or "all"

  // Form states for creating/editing
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    date: new Date().toISOString().substring(0, 10),
    type: "income" as "income" | "expense",
    category: "Product Sale",
    description: "",
    amount: ""
  });

  const incomeCategories = [
    "Product Sale",
    "Consulting",
    "Training",
    "Maintenance",
    "Subsidy",
    "Other"
  ];

  const expenseCategories = [
    "Server Cost",
    "Office Rent",
    "Salary",
    "Marketing",
    "Operational",
    "Internet",
    "Tax",
    "Other"
  ];

  // Fetch all transactions from API
  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/cashflow");
      if (res.ok) {
        const data = await res.json();
        setTransactions(data);
      }
    } catch (err) {
      console.error("Failed to load cashflow data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
    window.addEventListener("db-updated", fetchTransactions);
    return () => window.removeEventListener("db-updated", fetchTransactions);
  }, []);

  // Sync category selection when switching type in form
  useEffect(() => {
    if (formData.type === "income") {
      setFormData(prev => ({ ...prev, category: "Product Sale" }));
    } else {
      setFormData(prev => ({ ...prev, category: "Server Cost" }));
    }
  }, [formData.type]);

  const handleOpenAdd = () => {
    setEditingId(null);
    setFormData({
      date: new Date().toISOString().substring(0, 10),
      type: "income",
      category: "Product Sale",
      description: "",
      amount: ""
    });
    setShowModal(true);
  };

  const handleOpenEdit = (tx: CashflowTx) => {
    setEditingId(tx.id);
    setFormData({
      date: tx.date,
      type: tx.type,
      category: tx.category,
      description: tx.description,
      amount: tx.amount.toString()
    });
    setShowModal(true);
  };

  const handleSaveTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.description.trim() || !formData.amount || Number(formData.amount) <= 0) {
      setErrorMsg(lang === "id" ? "Mohon isi semua data dengan benar." : "Please fill in all details correctly.");
      return;
    }

    setSubmitting(true);
    setSuccessMsg(null);
    setErrorMsg(null);

    const payload = {
      date: formData.date,
      type: formData.type,
      category: formData.category,
      description: formData.description,
      amount: Number(formData.amount)
    };

    try {
      const url = editingId ? `/api/cashflow/${editingId}` : "/api/cashflow";
      const method = editingId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        setSuccessMsg(
          editingId 
            ? (lang === "id" ? "Transaksi berhasil diperbarui!" : "Transaction updated successfully!")
            : (lang === "id" ? "Transaksi baru berhasil ditambahkan!" : "New transaction registered successfully!")
        );
        setShowModal(false);
        fetchTransactions();
        window.dispatchEvent(new Event("db-updated"));
        setTimeout(() => setSuccessMsg(null), 3000);
      } else {
        const errorData = await res.json();
        setErrorMsg(errorData.error || "Failed to process transaction.");
      }
    } catch (err) {
      setErrorMsg("Network error occurred.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteTransaction = async (id: string) => {
    // E-commerce orders can be modified, but deleting them is blocked for ledger trace
    if (id.startsWith("ord-")) {
      alert(lang === "id" ? "Transaksi dari penjualan e-commerce otomatis tidak dapat dihapus dari Buku Besar. Ubah status pesanan di menu Pesanan." : "Automated e-commerce sales transactions cannot be deleted directly from the ledger. Edit order status in Orders tab.");
      return;
    }

    if (!confirm(lang === "id" ? "Apakah Anda yakin ingin menghapus transaksi keuangan ini?" : "Are you sure you want to delete this financial transaction?")) {
      return;
    }

    try {
      const res = await fetch(`/api/cashflow/${id}`, { method: "DELETE" });
      if (res.ok) {
        setSuccessMsg(lang === "id" ? "Transaksi berhasil dihapus." : "Transaction deleted successfully.");
        fetchTransactions();
        window.dispatchEvent(new Event("db-updated"));
        setTimeout(() => setSuccessMsg(null), 3000);
      } else {
        setErrorMsg("Failed to delete transaction.");
      }
    } catch (err) {
      setErrorMsg("Network error occurred.");
    }
  };

  // Format currencies
  const formatPrice = (value: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0
    }).format(value);
  };

  // Calculations for Stats
  const filteredList = transactions.filter(t => {
    const matchesType = filterType === "all" || t.type === filterType;
    const matchesCategory = filterCategory === "all" || t.category === filterCategory;
    const matchesSearch = t.description.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          t.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesMonth = selectedMonth === "all" || t.date.startsWith(selectedMonth);

    return matchesType && matchesCategory && matchesSearch && matchesMonth;
  });

  const totalIncome = filteredList.filter(t => t.type === "income").reduce((acc, curr) => acc + curr.amount, 0);
  const totalExpense = filteredList.filter(t => t.type === "expense").reduce((acc, curr) => acc + curr.amount, 0);
  const netProfit = totalIncome - totalExpense;
  const marginPercentage = totalIncome > 0 ? (netProfit / totalIncome) * 100 : 0;

  // Extract unique months for filtering list
  const uniqueMonths: string[] = Array.from<string>(
    new Set(transactions.map(t => t.date.substring(0, 7)))
  ).sort((a: string, b: string) => b.localeCompare(a));

  // Category breakdown for reporting
  const categorySummary: { [key: string]: number } = {};
  filteredList.forEach(t => {
    const key = t.category;
    categorySummary[key] = (categorySummary[key] || 0) + t.amount;
  });

  // Daily aggregate breakdown for chart
  const dailyBreakdown: { [key: string]: { income: number; expense: number } } = {};
  // Sort reverse to process oldest first for the chart layout
  const sortedByDateAsc = [...filteredList].sort((a, b) => a.date.localeCompare(b.date));
  
  // Take last 10 unique active transaction days to draw a neat graph
  sortedByDateAsc.forEach(t => {
    const dateStr = t.date;
    if (!dailyBreakdown[dateStr]) {
      dailyBreakdown[dateStr] = { income: 0, expense: 0 };
    }
    if (t.type === "income") {
      dailyBreakdown[dateStr].income += t.amount;
    } else {
      dailyBreakdown[dateStr].expense += t.amount;
    }
  });

  const dailyChartData = Object.keys(dailyBreakdown).map(date => ({
    date,
    income: dailyBreakdown[date].income,
    expense: dailyBreakdown[date].expense
  })).slice(-10); // last 10 days

  // Generate Excel/CSV report data download
  const downloadCSVReport = () => {
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Tanggal,Tipe,Kategori,Keterangan,Jumlah (IDR)\n";

    filteredList.forEach(t => {
      const formattedType = t.type === "income" ? "Pemasukan" : "Pengeluaran";
      const cleanDesc = t.description.replace(/,/g, " ");
      csvContent += `${t.date},${formattedType},${t.category},${cleanDesc},${t.amount}\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `laporan_keuangan_fas_${selectedMonth !== "all" ? selectedMonth : "lengkap"}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6" id="financial-reports-panel">
      
      {/* Tab Header with Main Stats */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-blue-50 pb-4 gap-4">
        <div>
          <h3 className="font-display font-black text-xl text-brand-dark tracking-tight">
            {lang === "id" ? "Laporan Arus Kas & Keuangan" : "Corporate Cashflow & Financial Ledger"}
          </h3>
          <p className="text-xs text-gray-400 mt-0.5">
            {lang === "id" 
              ? "Sistem akunting internal lengkap yang memantau pemasukan (e-commerce, jasa) dan pengeluaran harian." 
              : "Unified corporate double-entry accounting tracking daily revenues, client services and operational costs."}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={downloadCSVReport}
            className="px-4 py-2.5 bg-brand-light border border-blue-100 hover:bg-blue-50 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-all text-brand-navy cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>{lang === "id" ? "Unduh Laporan CSV" : "Export CSV Ledger"}</span>
          </button>

          <button
            type="button"
            onClick={handleOpenAdd}
            className="px-4 py-2.5 bg-brand-dark hover:bg-brand-accent text-white hover:text-brand-dark rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-all cursor-pointer shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>{lang === "id" ? "Catat Transaksi" : "Log Transaction"}</span>
          </button>
        </div>
      </div>

      {/* Financial Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* Total Incomes */}
        <div className="bg-white border border-blue-50 rounded-3xl p-5 shadow-sm flex items-center justify-between relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-20 h-20 bg-emerald-500/5 rounded-full blur-xl group-hover:scale-125 transition-transform"></div>
          <div className="space-y-1">
            <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">
              {lang === "id" ? "Total Pemasukan" : "Total Revenues"}
            </span>
            <h4 className="font-mono text-lg sm:text-xl font-black text-brand-dark">
              {formatPrice(totalIncome)}
            </h4>
            <div className="text-[10px] text-emerald-600 font-extrabold flex items-center gap-0.5">
              <TrendingUp className="w-3 h-3" />
              <span>{lang === "id" ? "Pendapatan kotor akumulatif" : "Accumulated gross profit"}</span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 shadow-sm shrink-0">
            <TrendingUp className="w-5 h-5" />
          </div>
        </div>

        {/* Total Expenses */}
        <div className="bg-white border border-blue-50 rounded-3xl p-5 shadow-sm flex items-center justify-between relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-20 h-20 bg-rose-500/5 rounded-full blur-xl group-hover:scale-125 transition-transform"></div>
          <div className="space-y-1">
            <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">
              {lang === "id" ? "Total Pengeluaran (Biaya)" : "Total Operating Costs"}
            </span>
            <h4 className="font-mono text-lg sm:text-xl font-black text-brand-dark">
              {formatPrice(totalExpense)}
            </h4>
            <div className="text-[10px] text-rose-600 font-extrabold flex items-center gap-0.5">
              <TrendingDown className="w-3 h-3" />
              <span>{lang === "id" ? "Biaya & operasional harian" : "Daily operational overhead"}</span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-2xl bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-600 shadow-sm shrink-0">
            <TrendingDown className="w-5 h-5" />
          </div>
        </div>

        {/* Net Profit */}
        <div className="bg-white border border-blue-50 rounded-3xl p-5 shadow-sm flex items-center justify-between relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-20 h-20 bg-blue-500/5 rounded-full blur-xl group-hover:scale-125 transition-transform"></div>
          <div className="space-y-1">
            <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">
              {lang === "id" ? "Saldo Bersih (Laba/Rugi)" : "Net Balance (Profit)"}
            </span>
            <h4 className={`font-mono text-lg sm:text-xl font-black ${netProfit >= 0 ? "text-blue-600" : "text-rose-600"}`}>
              {formatPrice(netProfit)}
            </h4>
            <div className={`text-[10px] font-extrabold flex items-center gap-0.5 ${netProfit >= 0 ? "text-blue-600" : "text-rose-600"}`}>
              <span>{netProfit >= 0 ? (lang === "id" ? "Surplus Keuangan" : "Financial Surplus") : (lang === "id" ? "Defisit Anggaran" : "Budget Deficit")}</span>
            </div>
          </div>
          <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shadow-sm shrink-0 ${
            netProfit >= 0 ? "bg-blue-50 border border-blue-100 text-blue-600" : "bg-rose-50 border border-rose-100 text-rose-600"
          }`}>
            <DollarSign className="w-5 h-5" />
          </div>
        </div>

        {/* Margin Percent */}
        <div className="bg-white border border-blue-50 rounded-3xl p-5 shadow-sm flex items-center justify-between relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-20 h-20 bg-amber-500/5 rounded-full blur-xl group-hover:scale-125 transition-transform"></div>
          <div className="space-y-1">
            <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">
              Operating Margin (%)
            </span>
            <h4 className="font-mono text-lg sm:text-xl font-black text-brand-dark">
              {marginPercentage.toFixed(1)}%
            </h4>
            <div className="text-[10px] text-gray-400 font-extrabold">
              <span>{lang === "id" ? "Rasio efisiensi profit" : "Profit efficiency ratio"}</span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-2xl bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-600 shadow-sm shrink-0">
            <Layers className="w-5 h-5" />
          </div>
        </div>

      </div>

      {/* Dynamic Graph Trend Area Chart (Pure Animated React SVG Chart for 100% Stability) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Daily Cashflow Trend Chart */}
        <div className="lg:col-span-8 bg-white border border-blue-50 rounded-[2rem] p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-display font-extrabold text-sm sm:text-base text-brand-dark">
                {lang === "id" ? "Grafik Tren Arus Kas Harian (10 Hari Terakhir)" : "Daily Cashflow Trend Chart (Last 10 Active Days)"}
              </h4>
              <p className="text-[10px] text-gray-400">Pemasukan vs Pengeluaran dalam ribuan rupiah</p>
            </div>
            
            {/* Chart Legend */}
            <div className="flex items-center gap-3 text-[10px] font-bold">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-emerald-500 inline-block"></span>
                <span className="text-gray-500">{lang === "id" ? "Pemasukan" : "Incomes"}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-rose-500 inline-block"></span>
                <span className="text-gray-500">{lang === "id" ? "Pengeluaran" : "Expenses"}</span>
              </div>
            </div>
          </div>

          {dailyChartData.length === 0 ? (
            <div className="py-24 text-center text-gray-400 text-xs italic">
              No transactions recorded for selected filters.
            </div>
          ) : (
            <div className="pt-4 h-64 w-full flex flex-col justify-between">
              
              {/* SVG Chart Body */}
              <div className="relative flex-1 flex items-end justify-between h-48 border-b border-gray-100 pb-2 gap-2 sm:gap-4">
                {dailyChartData.map((data, idx) => {
                  const maxVal = Math.max(...dailyChartData.map(d => Math.max(d.income, d.expense)), 10000000);
                  const incomeHeight = (data.income / maxVal) * 100;
                  const expenseHeight = (data.expense / maxVal) * 100;

                  return (
                    <div key={idx} className="flex-1 flex flex-col items-center justify-end h-full group relative">
                      
                      {/* Bars Container */}
                      <div className="w-full flex items-end justify-center gap-1 h-full max-w-[40px]">
                        {/* Income Bar */}
                        <div 
                          className="w-1/2 bg-emerald-500 hover:bg-emerald-600 rounded-t-sm transition-all duration-700"
                          style={{ height: `${incomeHeight}%`, minHeight: data.income > 0 ? "3px" : "0" }}
                        ></div>
                        {/* Expense Bar */}
                        <div 
                          className="w-1/2 bg-rose-500 hover:bg-rose-600 rounded-t-sm transition-all duration-700"
                          style={{ height: `${expenseHeight}%`, minHeight: data.expense > 0 ? "3px" : "0" }}
                        ></div>
                      </div>

                      {/* Tooltip Overlay */}
                      <div className="opacity-0 group-hover:opacity-100 absolute bottom-full left-1/2 -translate-x-1/2 bg-brand-dark text-white text-[9px] font-mono p-2 rounded-xl shadow-lg border border-brand-light z-10 transition-all mb-2 pointer-events-none whitespace-nowrap">
                        <p className="font-extrabold border-b border-white/10 pb-1 mb-1">{data.date}</p>
                        <p className="text-emerald-400">In: {formatPrice(data.income)}</p>
                        <p className="text-rose-400">Out: {formatPrice(data.expense)}</p>
                      </div>

                      {/* X-Axis Label */}
                      <span className="text-[8px] sm:text-[9px] font-mono font-semibold text-gray-400 mt-2 truncate w-full text-center">
                        {data.date.substring(5)}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Y-Axis Label Grid Reference */}
              <div className="flex justify-between text-[8px] font-mono font-bold text-gray-400 pt-1.5">
                <span>Rp 0</span>
                <span>Max Ref: {formatPrice(Math.max(...dailyChartData.map(d => Math.max(d.income, d.expense)), 10000000))}</span>
              </div>
            </div>
          )}
        </div>

        {/* Categorical Breakdown Report (4 Columns) */}
        <div className="lg:col-span-4 bg-white border border-blue-50 rounded-[2rem] p-6 shadow-sm space-y-5">
          <div>
            <h4 className="font-display font-extrabold text-sm sm:text-base text-brand-dark">
              {lang === "id" ? "Proporsi Alokasi Kategori" : "Revenues & Costs Breakdown"}
            </h4>
            <p className="text-[10px] text-gray-400">Kontribusi nominal per pos keuangan</p>
          </div>

          <div className="space-y-3.5 pt-1.5 max-h-[250px] overflow-y-auto pr-1">
            {Object.keys(categorySummary).length === 0 ? (
              <p className="text-xs text-gray-400 italic py-10 text-center">No categories recorded yet.</p>
            ) : (
              Object.keys(categorySummary).map((catName, idx) => {
                const amountVal = categorySummary[catName];
                const totalAll = Object.values(categorySummary).reduce((a, b) => a + b, 0);
                const pct = (amountVal / totalAll) * 100;

                const isExpenseCategory = expenseCategories.includes(catName);

                return (
                  <div key={idx} className="space-y-1 text-xs">
                    <div className="flex justify-between font-semibold">
                      <span className="text-gray-600 flex items-center gap-1">
                        <span className={`w-2 h-2 rounded-full ${isExpenseCategory ? "bg-rose-400" : "bg-emerald-400"}`}></span>
                        {catName}
                      </span>
                      <span className="font-mono text-brand-dark">{pct.toFixed(1)}%</span>
                    </div>
                    <div className="flex items-center justify-between text-[10px] text-gray-400 font-mono">
                      <span>{formatPrice(amountVal)}</span>
                    </div>
                    <div className="h-1.5 w-full bg-brand-light rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full ${isExpenseCategory ? "bg-rose-500" : "bg-emerald-500"}`}
                        style={{ width: `${pct}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

      </div>

      {/* Filter and Ledger Table Section */}
      <div className="bg-white border border-blue-50 rounded-[2.5rem] p-6 shadow-sm space-y-5">
        
        {/* Filter Controls Bar */}
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 border-b border-blue-50 pb-5">
          
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-brand-accent shrink-0" />
            <h4 className="font-display font-black text-sm text-brand-dark">
              {lang === "id" ? "Buku Besar Transaksi (Ledger)" : "Double-Entry Master Ledger"}
            </h4>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs">
            
            {/* Search Input */}
            <div className="relative">
              <input
                type="text"
                placeholder={lang === "id" ? "Cari deskripsi..." : "Search description..."}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 pr-4 py-2 w-48 sm:w-56 rounded-xl border border-blue-50 focus:outline-none focus:border-brand-accent text-xs bg-brand-light/30"
              />
              <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-2.5" />
            </div>

            {/* Type Selector */}
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as any)}
              className="px-3 py-2 rounded-xl border border-blue-50 focus:outline-none focus:border-brand-accent bg-brand-light/30 font-bold"
            >
              <option value="all">{lang === "id" ? "Semua Tipe" : "All Flows"}</option>
              <option value="income">{lang === "id" ? "Pemasukan (In)" : "Revenues Only"}</option>
              <option value="expense">{lang === "id" ? "Pengeluaran (Out)" : "Expenses Only"}</option>
            </select>

            {/* Month Selector */}
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="px-3 py-2 rounded-xl border border-blue-50 focus:outline-none focus:border-brand-accent bg-brand-light/30 font-bold font-mono"
            >
              <option value="all">{lang === "id" ? "Semua Periode" : "All Months"}</option>
              {uniqueMonths.map(m => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>

            {/* Reset Filters button if active */}
            {(filterType !== "all" || filterCategory !== "all" || searchQuery !== "" || selectedMonth !== "all") && (
              <button
                type="button"
                onClick={() => {
                  setFilterType("all");
                  setFilterCategory("all");
                  setSearchQuery("");
                  setSelectedMonth("all");
                }}
                className="px-2.5 py-2 text-rose-600 hover:text-rose-700 bg-rose-50 rounded-xl font-bold flex items-center gap-1 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            )}

          </div>

        </div>

        {/* Ledger Table grid */}
        {loading ? (
          <div className="py-20 text-center text-gray-400">
            <RefreshCw className="w-8 h-8 rounded-full text-brand-accent animate-spin mx-auto mb-2" />
            <span>Loading ledger details...</span>
          </div>
        ) : filteredList.length === 0 ? (
          <div className="py-16 text-center text-gray-400 text-xs italic">
            {lang === "id" ? "Tidak ada rekaman transaksi yang sesuai filter." : "No transactions found matching criteria."}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-blue-50 text-gray-400 font-bold">
                  <th className="py-3 px-3">{lang === "id" ? "Tanggal" : "Date"}</th>
                  <th className="py-3 px-3">{lang === "id" ? "Aliran" : "Flow Type"}</th>
                  <th className="py-3 px-3">{lang === "id" ? "Kategori" : "Category"}</th>
                  <th className="py-3 px-3">{lang === "id" ? "Deskripsi Transaksi" : "Transaction Ledger Description"}</th>
                  <th className="py-3 px-3 text-right">{lang === "id" ? "Jumlah (IDR)" : "Amount (IDR)"}</th>
                  <th className="py-3 px-3 text-center">{lang === "id" ? "Aksi" : "Actions"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-blue-50/60 text-brand-navy">
                {filteredList.map((t) => {
                  const isEcommOrder = t.id.startsWith("ord-");
                  return (
                    <tr key={t.id} className="hover:bg-brand-light/20 transition-all font-sans">
                      <td className="py-3.5 px-3 font-mono font-bold text-gray-500 whitespace-nowrap">
                        {t.date}
                      </td>
                      
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase font-black ${
                          t.type === "income" 
                            ? "bg-emerald-500/10 text-emerald-600 border border-emerald-100" 
                            : "bg-rose-500/10 text-rose-600 border border-rose-100"
                        }`}>
                          {t.type === "income" ? "MASUK (IN)" : "KELUAR (OUT)"}
                        </span>
                      </td>

                      <td className="py-3.5 px-3 whitespace-nowrap font-semibold">
                        {t.category}
                      </td>

                      <td className="py-3.5 px-3">
                        <div className="space-y-0.5 max-w-sm sm:max-w-md">
                          <p className="font-bold text-brand-dark leading-snug line-clamp-2">{t.description}</p>
                          {isEcommOrder && (
                            <span className="inline-flex items-center gap-1 text-[9px] bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded font-mono font-black uppercase">
                              <CreditCard className="w-2.5 h-2.5" />
                              <span>E-Commerce Automated Ledger Link</span>
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="py-3.5 px-3 text-right font-mono font-extrabold text-brand-dark whitespace-nowrap">
                        {t.type === "income" ? "+" : "-"}{formatPrice(t.amount)}
                      </td>

                      <td className="py-3.5 px-3">
                        <div className="flex items-center justify-center gap-1.5">
                          {isEcommOrder ? (
                            <span className="text-[10px] text-gray-400 font-mono italic">Protected Ledger</span>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={() => handleOpenEdit(t)}
                                className="p-1.5 hover:bg-blue-50 text-blue-600 hover:text-blue-700 rounded-lg transition-all cursor-pointer"
                                title="Edit Transaction"
                              >
                                <Edit className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteTransaction(t.id)}
                                className="p-1.5 hover:bg-rose-50 text-rose-600 hover:text-rose-700 rounded-lg transition-all cursor-pointer"
                                title="Delete Transaction"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

      </div>

      {/* Transaction Entry & Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-brand-dark/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn">
          <div className="bg-white rounded-3xl border border-blue-100 w-full max-w-lg p-6 shadow-xl relative animate-scaleUp">
            
            <button
              type="button"
              onClick={() => setShowModal(false)}
              className="absolute right-4 top-4 p-1.5 hover:bg-brand-light rounded-xl text-gray-400 hover:text-brand-dark cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="font-display font-black text-lg text-brand-dark mb-1">
              {editingId ? (lang === "id" ? "Edit Catatan Transaksi" : "Edit Ledger Entry") : (lang === "id" ? "Catat Transaksi Baru" : "Log New Cashflow Entry")}
            </h3>
            <p className="text-xs text-gray-400 mb-5">
              Fill out general ledger documentation. Double entry audit trails will persist in JSON databases.
            </p>

            <form onSubmit={handleSaveTransaction} className="space-y-4 text-xs sm:text-sm">
              
              {/* Type toggle */}
              <div className="space-y-1.5">
                <label className="font-bold text-gray-500">Transaction Flow Direction</label>
                <div className="grid grid-cols-2 gap-2 bg-brand-light p-1 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, type: "income" }))}
                    className={`py-2 rounded-lg font-extrabold text-xs transition-all cursor-pointer ${
                      formData.type === "income"
                        ? "bg-white text-emerald-600 shadow border border-blue-100"
                        : "text-gray-500 hover:text-brand-navy"
                    }`}
                  >
                    {lang === "id" ? "Pemasukan (Income)" : "Revenue (In)"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, type: "expense" }))}
                    className={`py-2 rounded-lg font-extrabold text-xs transition-all cursor-pointer ${
                      formData.type === "expense"
                        ? "bg-white text-rose-600 shadow border border-blue-100"
                        : "text-gray-500 hover:text-brand-navy"
                    }`}
                  >
                    {lang === "id" ? "Pengeluaran (Expense)" : "Operating Costs (Out)"}
                  </button>
                </div>
              </div>

              {/* Date & Category */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="font-bold text-gray-500">Transaction Date</label>
                  <input
                    type="date"
                    required
                    value={formData.date}
                    onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
                    className="w-full px-3 py-2.5 rounded-xl border border-blue-50 focus:outline-none focus:border-brand-accent bg-white font-mono text-xs sm:text-sm"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-bold text-gray-500">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                    className="w-full px-3 py-2.5 rounded-xl border border-blue-50 focus:outline-none focus:border-brand-accent bg-white text-xs sm:text-sm"
                  >
                    {formData.type === "income" 
                      ? incomeCategories.map(c => <option key={c} value={c}>{c}</option>)
                      : expenseCategories.map(c => <option key={c} value={c}>{c}</option>)
                    }
                  </select>
                </div>
              </div>

              {/* Amount */}
              <div className="space-y-1.5">
                <label className="font-bold text-gray-500">Transaction Value Amount (IDR)</label>
                <div className="relative">
                  <span className="absolute left-3.5 top-2.5 font-bold text-gray-400 text-xs font-mono">Rp</span>
                  <input
                    type="number"
                    required
                    min={1}
                    placeholder="e.g. 5000000"
                    value={formData.amount}
                    onChange={(e) => setFormData(prev => ({ ...prev, amount: e.target.value }))}
                    className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-blue-50 focus:outline-none focus:border-brand-accent bg-white font-mono"
                  />
                </div>
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <label className="font-bold text-gray-500">Ledger Entry Description</label>
                <input
                  type="text"
                  required
                  placeholder={lang === "id" ? "Contoh: Pembelian lisensi HEDRA, Biaya sewa server..." : "E.g. Server hosting renewal, Training workshop invoice..."}
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  className="w-full px-4 py-2.5 rounded-xl border border-blue-50 focus:outline-none focus:border-brand-accent bg-white"
                />
              </div>

              {/* Modal controls */}
              <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-blue-50">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2.5 border border-blue-50 text-gray-500 hover:text-brand-dark rounded-xl font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 bg-brand-dark hover:bg-brand-accent text-white hover:text-brand-dark rounded-xl font-extrabold flex items-center gap-1 cursor-pointer transition-all shadow"
                >
                  {submitting ? "Processing..." : (editingId ? "Save Changes" : "Log Entry")}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
