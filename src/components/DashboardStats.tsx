import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { 
  TrendingUp, 
  ShoppingBag, 
  BookOpen, 
  Users, 
  Eye, 
  Sparkles, 
  DollarSign,
  AlertCircle,
  Clock
} from "lucide-react";

interface StatsData {
  totalRevenue: number;
  currentMonthRevenue: number;
  pendingTransactions: number;
  ordersCount: number;
  articlesCount: number;
  totalViews: number;
  productsCount: number;
  subscribersCount: number;
  bestSelling: { name: string; qty: number }[];
  recentOrders: any[];
}

interface DashboardStatsProps {
  lang: "id" | "en";
}

export default function DashboardStats({ lang }: DashboardStatsProps) {
  const [stats, setStats] = useState<StatsData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    try {
      const res = await fetch("/api/stats");
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch (err) {
      console.error("Failed to load dashboard stats:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
    window.addEventListener("db-updated", fetchStats);
    return () => window.removeEventListener("db-updated", fetchStats);
  }, []);

  const formatPrice = (value: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0
    }).format(value);
  };

  if (loading) {
    return (
      <div className="py-24 flex items-center justify-center">
        <span className="w-10 h-10 border-4 border-brand-accent border-t-transparent rounded-full animate-spin"></span>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="p-8 text-center bg-red-50 text-red-700 rounded-3xl border border-red-200">
        <AlertCircle className="w-8 h-8 mx-auto mb-2" />
        <p className="font-extrabold">{lang === "id" ? "Gagal memuat data statistik" : "Failed to load statistics"}</p>
      </div>
    );
  }

  return (
    <div className="space-y-8" id="admin-dashboard-stats">
      
      {/* Financial Overview Widget (Animated with motion/react) */}
      <motion.div 
        initial={{ opacity: 0, y: -15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="bg-gradient-to-br from-brand-dark to-brand-navy text-white rounded-[2.5rem] p-6 sm:p-8 shadow-xl border border-blue-950 flex flex-col lg:flex-row lg:items-center justify-between gap-6 overflow-hidden relative"
      >
        {/* Subtle Ambient Background Ornaments */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-brand-accent/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-20 -left-20 w-48 h-48 bg-blue-500/10 rounded-full blur-2xl pointer-events-none"></div>

        <div className="space-y-2 relative z-10">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-brand-accent animate-ping"></span>
            <span className="text-xs uppercase tracking-wider font-extrabold text-brand-accent">
              {lang === "id" ? "Sistem Akunting Internal" : "Internal Ledger System"}
            </span>
          </div>
          <h3 className="font-display font-black text-2xl sm:text-3xl text-white tracking-tight leading-none">
            {lang === "id" ? "Ikhtisar Keuangan Perusahaan" : "Corporate Financial Overview"}
          </h3>
          <p className="text-xs text-gray-300 max-w-xl leading-relaxed">
            {lang === "id" 
              ? "Tinjauan cepat kinerja e-commerce dan penagihan lisensi perangkat lunak secara langsung." 
              : "Real-time summary of solution sales, monthly license invoicing, and pending order pipelines."}
          </p>
        </div>

        {/* Metrics Container */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 shrink-0 lg:w-96 relative z-10">
          
          {/* Current Month Revenue */}
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.15, duration: 0.4 }}
            className="bg-white/5 backdrop-blur-md rounded-2xl p-4.5 border border-white/10 flex flex-col justify-between"
          >
            <div className="flex items-center justify-between gap-2 pb-2">
              <span className="text-[10px] uppercase font-bold text-brand-accent tracking-wider">
                {lang === "id" ? "Pendapatan Bulan Ini" : "This Month Revenue"}
              </span>
              <div className="p-1 rounded bg-brand-accent/10 text-brand-accent">
                <TrendingUp className="w-3.5 h-3.5" />
              </div>
            </div>
            <div>
              <span className="text-xs text-gray-400 font-medium font-sans block">
                {new Date().toLocaleString(lang === 'id' ? 'id-ID' : 'en-US', { month: 'long', year: 'numeric' })}
              </span>
              <h5 className="font-mono text-base sm:text-lg font-black text-white mt-1">
                {formatPrice(stats.currentMonthRevenue || 0)}
              </h5>
            </div>
          </motion.div>

          {/* Pending Transactions */}
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.25, duration: 0.4 }}
            className="bg-white/5 backdrop-blur-md rounded-2xl p-4.5 border border-white/10 flex flex-col justify-between relative group overflow-hidden"
          >
            <div className="flex items-center justify-between gap-2 pb-2">
              <span className="text-[10px] uppercase font-bold text-amber-400 tracking-wider">
                {lang === "id" ? "Transaksi Tertunda" : "Pending Orders"}
              </span>
              <div className="p-1 rounded bg-amber-400/10 text-amber-400">
                <Clock className="w-3.5 h-3.5" />
              </div>
            </div>
            <div>
              <span className="text-xs text-gray-400 font-medium font-sans block">
                {lang === "id" ? "Menunggu Verifikasi" : "Awaiting Verification"}
              </span>
              <h5 className="font-mono text-base sm:text-lg font-black text-white mt-1 flex items-center gap-1.5">
                <span>{stats.pendingTransactions || 0}</span>
                <span className="text-xs text-amber-400 font-bold font-sans">
                  {lang === "id" ? "pesanan" : "orders"}
                </span>
              </h5>
            </div>
          </motion.div>

        </div>
      </motion.div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Total Revenue */}
        <div className="bg-white border border-blue-50 rounded-3xl p-6 shadow-sm flex items-center justify-between relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-20 h-20 bg-emerald-500/5 rounded-full blur-xl group-hover:scale-125 transition-transform"></div>
          <div className="space-y-1">
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
              {lang === "id" ? "Total Pendapatan" : "Total Revenue"}
            </span>
            <h4 className="font-mono text-xl sm:text-2xl font-black text-brand-dark">
              {formatPrice(stats.totalRevenue)}
            </h4>
            <div className="text-[11px] font-bold text-emerald-600 flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>{lang === "id" ? "+15.4% bulan ini" : "+15.4% this month"}</span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 shadow-sm">
            <DollarSign className="w-6 h-6" />
          </div>
        </div>

        {/* Orders Count */}
        <div className="bg-white border border-blue-50 rounded-3xl p-6 shadow-sm flex items-center justify-between relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-20 h-20 bg-brand-accent/5 rounded-full blur-xl group-hover:scale-125 transition-transform"></div>
          <div className="space-y-1">
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
              {lang === "id" ? "Total Transaksi" : "Orders Count"}
            </span>
            <h4 className="font-mono text-xl sm:text-2xl font-black text-brand-dark">
              {stats.ordersCount}
            </h4>
            <div className="text-[11px] font-bold text-brand-navy flex items-center gap-1">
              <ShoppingBag className="w-3.5 h-3.5 text-brand-accent" />
              <span>{lang === "id" ? "Sandbox simulator" : "Sandbox simulation"}</span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-brand-navy shadow-sm">
            <ShoppingBag className="w-6 h-6" />
          </div>
        </div>

        {/* Total Views */}
        <div className="bg-white border border-blue-50 rounded-3xl p-6 shadow-sm flex items-center justify-between relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-20 h-20 bg-blue-500/5 rounded-full blur-xl group-hover:scale-125 transition-transform"></div>
          <div className="space-y-1">
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
              {lang === "id" ? "Kunjungan Artikel" : "Article Views"}
            </span>
            <h4 className="font-mono text-xl sm:text-2xl font-black text-brand-dark">
              {stats.totalViews}
            </h4>
            <div className="text-[11px] font-bold text-gray-500 flex items-center gap-1">
              <BookOpen className="w-3.5 h-3.5 text-brand-accent" />
              <span>{stats.articlesCount} {lang === "id" ? "artikel terbit" : "published articles"}</span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-purple-50 border border-purple-100 flex items-center justify-center text-purple-600 shadow-sm">
            <Eye className="w-6 h-6" />
          </div>
        </div>

        {/* Newsletter Subscribers */}
        <div className="bg-white border border-blue-50 rounded-3xl p-6 shadow-sm flex items-center justify-between relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-20 h-20 bg-brand-accent/5 rounded-full blur-xl group-hover:scale-125 transition-transform"></div>
          <div className="space-y-1">
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
              {lang === "id" ? "Langganan Buletin" : "Subscribers"}
            </span>
            <h4 className="font-mono text-xl sm:text-2xl font-black text-brand-dark">
              {stats.subscribersCount}
            </h4>
            <div className="text-[11px] font-bold text-brand-accent flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{lang === "id" ? "Terkoneksi Mailchimp" : "Mailchimp sync live"}</span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-600 shadow-sm">
            <Users className="w-6 h-6" />
          </div>
        </div>

      </div>

      {/* Visual Analytics row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Best Selling Products Chart Simulation (7 Columns) */}
        <div className="lg:col-span-7 bg-white border border-blue-50 rounded-[2rem] p-6 sm:p-8 shadow-sm space-y-6">
          <h4 className="font-display font-extrabold text-base sm:text-lg text-brand-dark">
            {lang === "id" ? "Produk Paling Laku" : "Best-Selling Solutions"}
          </h4>

          {stats.bestSelling.length === 0 ? (
            <p className="text-sm text-gray-400 italic">
              {lang === "id" ? "Belum ada transaksi pembayaran lunas." : "No paid orders completed yet."}
            </p>
          ) : (
            <div className="space-y-4 pt-2">
              {stats.bestSelling.map((prod, idx) => {
                const maxQty = Math.max(...stats.bestSelling.map(p => p.qty), 1);
                const percent = (prod.qty / maxQty) * 100;
                return (
                  <div key={idx} className="space-y-1.5">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-bold text-brand-dark line-clamp-1">{prod.name}</span>
                      <span className="font-mono font-extrabold text-brand-navy">{prod.qty} {lang === "id" ? "unit" : "units"}</span>
                    </div>
                    {/* Progress visual bar */}
                    <div className="h-2.5 w-full bg-brand-light rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-brand-accent rounded-full transition-all duration-1000"
                        style={{ width: `${percent}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Quick Recent Activity list (5 Columns) */}
        <div className="lg:col-span-5 bg-white border border-blue-50 rounded-[2rem] p-6 sm:p-8 shadow-sm space-y-6">
          <h4 className="font-display font-extrabold text-base sm:text-lg text-brand-dark">
            {lang === "id" ? "Aktivitas Pesanan Terkini" : "Recent Orders"}
          </h4>

          {stats.recentOrders.length === 0 ? (
            <p className="text-sm text-gray-400 italic">
              {lang === "id" ? "Belum ada pesanan masuk." : "No orders found."}
            </p>
          ) : (
            <div className="space-y-4">
              {stats.recentOrders.map((ord) => (
                <div key={ord.id} className="flex justify-between gap-4 text-xs p-3 rounded-xl bg-brand-light/35 border border-blue-50/50">
                  <div className="space-y-0.5">
                    <div className="font-extrabold text-brand-dark">
                      {ord.customer_name}
                    </div>
                    <div className="text-gray-400 font-mono text-[10px]">
                      {ord.order_number}
                    </div>
                  </div>

                  <div className="text-right space-y-1">
                    <div className="font-mono font-bold text-brand-dark">
                      {formatPrice(ord.total)}
                    </div>
                    <span className={`inline-block text-[9px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                      ord.status === "Completed" || ord.status === "Paid"
                        ? "bg-emerald-500/10 text-emerald-600"
                        : ord.status === "Cancelled"
                        ? "bg-rose-500/10 text-rose-600"
                        : "bg-amber-500/10 text-amber-600"
                    }`}>
                      {ord.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
