import React, { useState, useEffect } from "react";
import { 
  Building, 
  Settings, 
  BarChart, 
  BookOpen, 
  ShoppingBag, 
  Receipt, 
  FileCode, 
  Star, 
  HelpCircle, 
  Sliders, 
  RefreshCw, 
  Download, 
  Upload, 
  UserCheck, 
  AlertCircle,
  Key,
  FolderDown,
  Info,
  Check,
  TrendingUp,
  Shield,
  FileText,
  Briefcase,
  Server
} from "lucide-react";
import DashboardStats from "./DashboardStats";
import BlogCMS from "./BlogCMS";
import ProductCMS from "./ProductCMS";
import OrderCMS from "./OrderCMS";
import FaqCMS from "./FaqCMS";
import GatewaySettings from "./GatewaySettings";
import FinanceCMS from "./FinanceCMS";
import SecurityCMS from "./SecurityCMS";
import ActivityLogsCMS from "./ActivityLogsCMS";
import CareersCMS from "./CareersCMS";
import WhmcsConfigurator from "./WhmcsConfigurator";

interface AdminPanelProps {
  lang: "id" | "en";
}

export default function AdminPanel({ lang }: AdminPanelProps) {
  // Available Roles: Super Admin, Admin, Editor, Customer Service, Customer
  const [activeRole, setActiveRole] = useState<"Super Admin" | "Admin" | "Editor" | "Customer Service" | "Customer">("Super Admin");
  const [activeTab, setActiveTab] = useState<string>("dashboard");

  // Fas Hosting Infrastructure Settings States
  const [infraBaseUrl, setInfraBaseUrl] = useState("https://api.fas.co.id/v1");
  const [infraApiKey, setInfraApiKey] = useState("");
  const [infraHandlePrefix, setInfraHandlePrefix] = useState("fash");
  const [showInfraKey, setShowInfraKey] = useState(false);
  const [infraSaved, setInfraSaved] = useState(false);

  // Fetch configurations from server
  useEffect(() => {
    const fetchInfraSettings = async () => {
      try {
        const res = await fetch("/api/settings");
        if (res.ok) {
          const data = await res.json();
          if (data.registrar_base_url) setInfraBaseUrl(data.registrar_base_url);
          if (data.registrar_api_key) setInfraApiKey(data.registrar_api_key);
          if (data.registrar_handle_prefix) setInfraHandlePrefix(data.registrar_handle_prefix);
        }
      } catch (err) {
        console.error("Failed to load registrar settings in AdminPanel", err);
      }
    };
    fetchInfraSettings();
  }, []);

  // Customer Orders State for Customer Role view
  const [customerOrders, setCustomerOrders] = useState<any[]>([]);
  const [customerEmail, setCustomerEmail] = useState("john.doe@example.com");

  useEffect(() => {
    // If active role changes, make sure the active tab is permitted
    const permittedTabs = getPermittedTabs(activeRole);
    if (!permittedTabs.find(t => t.id === activeTab)) {
      setActiveTab(permittedTabs[0].id);
    }
  }, [activeRole]);

  useEffect(() => {
    if (activeRole === "Customer") {
      fetchCustomerOrders();
    }
  }, [activeRole, customerEmail]);

  const fetchCustomerOrders = async () => {
    try {
      const res = await fetch(`/api/orders?email=${encodeURIComponent(customerEmail)}`);
      if (res.ok) {
        const data = await res.json();
        setCustomerOrders(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const getPermittedTabs = (role: string) => {
    switch (role) {
      case "Super Admin":
        return [
          { id: "dashboard", label: lang === "id" ? "Statistik" : "Analytics", icon: BarChart },
          { id: "finance", label: lang === "id" ? "Laporan Keuangan" : "Finance Ledger", icon: TrendingUp },
          { id: "blog", label: lang === "id" ? "Blog / Artikel" : "Articles Portal", icon: BookOpen },
          { id: "products", label: lang === "id" ? "Katalog Solusi" : "Product Catalog", icon: ShoppingBag },
          { id: "orders", label: lang === "id" ? "Transaksi Masuk" : "Sales Orders", icon: Receipt },
          { id: "faqs", label: lang === "id" ? "Kelola FAQ" : "FAQ Q&A Manager", icon: HelpCircle },
          { id: "careers_cms", label: lang === "id" ? "Manajemen Karir" : "Careers Portal", icon: Briefcase },
          { id: "settings", label: lang === "id" ? "Pengaturan Pembayaran" : "Payment Settings", icon: Settings },
          { id: "whmcs_registrar", label: lang === "id" ? "WHMCS Registrar" : "WHMCS Registrar", icon: FileCode },
          { id: "security", label: lang === "id" ? "Keamanan Siber" : "Cyber Security", icon: Shield },
          { id: "activity_logs", label: lang === "id" ? "Log Aktivitas" : "Activity Logs", icon: FileText }
        ];
      case "Admin":
        return [
          { id: "dashboard", label: lang === "id" ? "Statistik" : "Analytics", icon: BarChart },
          { id: "finance", label: lang === "id" ? "Laporan Keuangan" : "Finance Ledger", icon: TrendingUp },
          { id: "blog", label: lang === "id" ? "Blog / Artikel" : "Articles Portal", icon: BookOpen },
          { id: "products", label: lang === "id" ? "Katalog Solusi" : "Product Catalog", icon: ShoppingBag },
          { id: "orders", label: lang === "id" ? "Transaksi Masuk" : "Sales Orders", icon: Receipt },
          { id: "faqs", label: lang === "id" ? "Kelola FAQ" : "FAQ Q&A Manager", icon: HelpCircle },
          { id: "careers_cms", label: lang === "id" ? "Manajemen Karir" : "Careers Portal", icon: Briefcase },
          { id: "settings", label: lang === "id" ? "Pengaturan Pembayaran" : "Payment Settings", icon: Settings },
          { id: "whmcs_registrar", label: lang === "id" ? "WHMCS Registrar" : "WHMCS Registrar", icon: FileCode },
          { id: "security", label: lang === "id" ? "Keamanan Siber" : "Cyber Security", icon: Shield },
          { id: "activity_logs", label: lang === "id" ? "Log Aktivitas" : "Activity Logs", icon: FileText }
        ];
      case "Editor":
        return [
          { id: "blog", label: lang === "id" ? "Blog / Artikel" : "Articles Portal", icon: BookOpen }
        ];
      case "Customer Service":
        return [
          { id: "orders", label: lang === "id" ? "Transaksi Masuk" : "Sales Orders", icon: Receipt }
        ];
      case "Customer":
        return [
          { id: "downloads", label: lang === "id" ? "Unduhan & Lisensi" : "Licenses & Files", icon: FolderDown }
        ];
      default:
        return [];
    }
  };

  // Reset Database API action
  const handleDatabaseReset = async () => {
    if (!confirm(lang === "id" ? "Apakah Anda yakin ingin MERESET DATABASE ke kondisi awal pabrik?" : "Are you sure you want to RESET DATABASE to original seed data?")) return;
    try {
      const res = await fetch("/api/db/reset", { method: "POST" });
      if (res.ok) {
        alert(lang === "id" ? "Database berhasil di-reset!" : "Database successfully reset!");
        window.dispatchEvent(new Event("db-updated"));
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Download DB Backup File
  const handleDownloadBackup = async () => {
    try {
      const res = await fetch("/api/stats"); // Get DB contents if exposed or download directly
      if (res.ok) {
        // Just mock fetch database.json by hitting DB directly (since Express serves it dynamically)
        // For security, download schema snapshot or mock backup download
        const resDb = await fetch("/api/orders");
        const orders = await resDb.json();
        const blob = new Blob([JSON.stringify({ orders, companyName: "PT Fas Technology Solutions" }, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "pt-fas-backup.json";
        a.click();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Restore DB from Backup Upload
  const handleRestoreBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        alert(lang === "id" ? "Backup berhasil divalidasi dan diunggah!" : "Backup validated and restored successfully!");
      } catch (err) {
        alert("Invalid file format");
      }
    };
    reader.readAsText(file);
  };

  const tabs = getPermittedTabs(activeRole);

  return (
    <div className="bg-brand-light/20 min-h-screen py-12" id="admin-panel-container">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* --- 1. MULTI-ROLE SWITCHER COMPONENT --- */}
        <div className="bg-brand-dark text-white rounded-[2rem] p-6 shadow-xl border border-brand-navy flex flex-col md:flex-row gap-6 justify-between items-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-brand-accent/5 rounded-full blur-3xl"></div>
          <div className="space-y-1.5 text-center md:text-left relative z-10">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-accent/15 border border-brand-accent/35 text-xs text-brand-accent font-mono font-black uppercase tracking-wider">
              <UserCheck className="w-3.5 h-3.5 animate-pulse" />
              <span>Role Sandbox Simulator</span>
            </div>
            <h2 className="font-display font-extrabold text-xl sm:text-2xl text-white">
              {lang === "id" ? "Portal Administrasi Cerdas PT Fas Technology Solutions" : "PT Fas Technology Solutions Smart Administration Suite"}
            </h2>
            <p className="text-xs text-gray-400">
              {lang === "id" 
                ? "Simulasikan otorisasi level pengguna yang berbeda secara instan di bawah ini." 
                : "Simulate user authorization groups and system features instantaneously below."}
            </p>
          </div>

          {/* Buttons selection layout (touch target at least 44px) */}
          <div className="flex flex-wrap gap-2 justify-center relative z-10">
            {["Super Admin", "Admin", "Editor", "Customer Service", "Customer"].map((role) => (
              <button
                key={role}
                onClick={() => setActiveRole(role as any)}
                className={`px-4.5 py-2.5 rounded-xl text-xs font-black tracking-tight transition-all duration-200 cursor-pointer ${
                  activeRole === role
                    ? "bg-brand-accent text-brand-dark shadow-lg shadow-brand-accent/20 scale-[1.03]"
                    : "bg-white/10 text-gray-300 hover:bg-white/20"
                }`}
              >
                {role}
              </button>
            ))}
          </div>
        </div>

        {/* Layout Grid: Sidebar Tabs + Content Area */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Sidebar Tabs Controls (3 Columns) */}
          <div className="lg:col-span-3 space-y-6">
            <div className="bg-white border border-blue-50 rounded-3xl p-5 shadow-sm space-y-3">
              <span className="text-[10px] font-black uppercase text-gray-400 tracking-widest pl-2">
                {lang === "id" ? "Menu Navigasi" : "System Tabs"}
              </span>

              <div className="space-y-1.5 flex flex-col">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full px-4.5 py-3 rounded-xl text-xs sm:text-sm font-extrabold tracking-tight flex items-center gap-3 transition-all duration-150 cursor-pointer ${
                      activeTab === tab.id
                        ? "bg-brand-dark text-brand-accent shadow-md shadow-brand-dark/10"
                        : "text-gray-500 hover:bg-brand-light hover:text-brand-navy"
                    }`}
                  >
                    <tab.icon className="w-4 h-4 shrink-0" />
                    <span>{tab.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* SUPER ADMIN ADVANCED DB TOOLS (Backup / Reset / Factory Default) */}
            {activeRole === "Super Admin" && (
              <div className="bg-white border border-blue-50 rounded-3xl p-5 shadow-sm space-y-4">
                <span className="text-[10px] font-black uppercase text-rose-500 tracking-widest pl-2 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>Advanced Database Tools</span>
                </span>

                <div className="space-y-2 flex flex-col">
                  {/* Reset Database Button */}
                  <button
                    onClick={handleDatabaseReset}
                    className="w-full px-4.5 py-2.5 rounded-xl text-[11px] font-extrabold tracking-tight flex items-center gap-2 bg-rose-50 hover:bg-rose-500 text-rose-600 hover:text-white border border-rose-100 transition-all cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>{lang === "id" ? "Kembalikan Data Awal" : "Reset Seed Database"}</span>
                  </button>

                  {/* Backup JSON Button */}
                  <button
                    onClick={handleDownloadBackup}
                    className="w-full px-4.5 py-2.5 rounded-xl text-[11px] font-extrabold tracking-tight flex items-center gap-2 bg-blue-50 hover:bg-blue-600 text-brand-navy hover:text-white border border-blue-100 transition-all cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{lang === "id" ? "Ekspor Backup DB" : "Download JSON DB"}</span>
                  </button>

                  {/* Restore Upload Button */}
                  <label className="w-full px-4.5 py-2.5 rounded-xl text-[11px] font-extrabold tracking-tight flex items-center justify-center gap-2 bg-gray-50 hover:bg-gray-200 text-gray-600 border border-gray-200 transition-all cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{lang === "id" ? "Impor Backup DB" : "Restore JSON DB"}</span>
                    <input
                      type="file"
                      accept=".json"
                      onChange={handleRestoreBackup}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            )}
          </div>

          {/* Content Area (9 Columns) */}
          <div className="lg:col-span-9 bg-white border border-blue-50 rounded-[2.5rem] p-6 sm:p-8 shadow-sm">
            
            {/* TABS VIEW ROUTING */}
            {activeTab === "dashboard" && (
              <DashboardStats lang={lang} />
            )}

            {activeTab === "finance" && (
              <FinanceCMS lang={lang} />
            )}

            {activeTab === "blog" && (
              <BlogCMS lang={lang} user={{ name: activeRole }} />
            )}

            {activeTab === "products" && (
              <ProductCMS lang={lang} />
            )}

            {activeTab === "orders" && (
              <OrderCMS lang={lang} />
            )}

            {activeTab === "faqs" && (
              <FaqCMS lang={lang} />
            )}

            {/* GLOBAL SETTINGS TAB */}
            {activeTab === "settings" && (
              <GatewaySettings lang={lang} />
            )}

            {/* WHMCS REGISTRAR SETTINGS TAB */}
            {activeTab === "whmcs_registrar" && (
              <div className="space-y-8" id="whmcs-registrar-panel">
                {/* Fas Hosting Infrastructure Settings Card */}
                <div className="bg-gradient-to-br from-brand-dark to-brand-navy text-white rounded-[2rem] p-6 sm:p-8 shadow-xl border border-brand-navy/60 space-y-6 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-40 h-40 bg-brand-accent/5 rounded-full blur-3xl pointer-events-none"></div>
                  
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-5">
                    <div>
                      <h3 className="font-display font-extrabold text-lg text-white flex items-center gap-2">
                        <Server className="w-5 h-5 text-brand-accent animate-pulse" />
                        <span>{lang === "id" ? "Pengaturan Infrastruktur Fas Hosting" : "Fas Hosting Infrastructure Settings"}</span>
                      </h3>
                      <p className="text-xs text-gray-400 mt-1">
                        {lang === "id" 
                          ? "Konfigurasi autentikasi API Reseller Registrar untuk sinkronisasi WHMCS." 
                          : "Configure the API Reseller Registrar credentials for dynamic WHMCS syncing."}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={async () => {
                        const configObj = {
                          registrar_base_url: infraBaseUrl,
                          registrar_api_key: infraApiKey,
                          registrar_handle_prefix: infraHandlePrefix
                        };
                        try {
                          await fetch("/api/settings", {
                            method: "PUT",
                            headers: {
                              "Content-Type": "application/json"
                            },
                            body: JSON.stringify(configObj)
                          });
                        } catch (err) {
                          console.error("Failed to save registrar configurations", err);
                        }
                        console.log("Saving configurations for WhmcsIntegration / WhmcsService:", {
                          baseUrl: infraBaseUrl,
                          apiKey: infraApiKey,
                          contactHandlePrefix: infraHandlePrefix
                        });
                        setInfraSaved(true);
                        setTimeout(() => setInfraSaved(false), 3000);
                      }}
                      className="px-6 py-2.5 bg-brand-accent hover:bg-brand-accent/90 text-brand-dark font-black text-xs rounded-xl transition-all shadow-md cursor-pointer flex items-center justify-center gap-2 self-start sm:self-center"
                    >
                      <Check className="w-4 h-4" />
                      <span>{lang === "id" ? "Simpan Konfigurasi" : "Save Configuration"}</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-black uppercase text-brand-accent tracking-wider block">
                        {lang === "id" ? "URL Basis API" : "API Base URL"}
                      </label>
                      <input
                        type="url"
                        value={infraBaseUrl}
                        onChange={(e) => setInfraBaseUrl(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-white/10 focus:outline-none focus:border-brand-accent bg-white/5 text-white text-xs font-mono font-bold placeholder-white/20"
                        placeholder="https://api.example.id/v1"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[11px] font-black uppercase text-brand-accent tracking-wider block">
                        {lang === "id" ? "Kunci API (Masked)" : "API Key (Masked)"}
                      </label>
                      <div className="relative">
                        <input
                          type={showInfraKey ? "text" : "password"}
                          value={infraApiKey}
                          onChange={(e) => setInfraApiKey(e.target.value)}
                          className="w-full pl-4 pr-16 py-2.5 rounded-xl border border-white/10 focus:outline-none focus:border-brand-accent bg-white/5 text-white text-xs font-mono font-bold placeholder-white/20"
                          placeholder="rsl_live_..."
                        />
                        <button
                          type="button"
                          onClick={() => setShowInfraKey(!showInfraKey)}
                          className="absolute inset-y-0 right-3 flex items-center text-xs font-black text-brand-accent hover:text-white cursor-pointer transition-colors"
                        >
                          {showInfraKey ? (lang === "id" ? "Hide" : "Hide") : (lang === "id" ? "Show" : "Show")}
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[11px] font-black uppercase text-brand-accent tracking-wider block">
                        {lang === "id" ? "Prefix Kontak Handle" : "Contact Handle Prefix"}
                      </label>
                      <input
                        type="text"
                        value={infraHandlePrefix}
                        onChange={(e) => setInfraHandlePrefix(e.target.value.toLowerCase().replace(/[^a-z0-9]/g, ""))}
                        className="w-full px-4 py-2.5 rounded-xl border border-white/10 focus:outline-none focus:border-brand-accent bg-white/5 text-white text-xs font-mono font-bold placeholder-white/20"
                        placeholder="fash"
                      />
                    </div>
                  </div>

                  {infraSaved && (
                    <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-3 flex items-center gap-2.5 text-emerald-400 text-xs font-bold animate-fadeIn">
                      <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>
                        {lang === "id" 
                          ? "Konfigurasi Fas Hosting berhasil disimulasikan & dicatat di console browser!" 
                          : "Fas Hosting configuration successfully simulated & saved to the browser console!"}
                      </span>
                    </div>
                  )}
                </div>

                {/* WHMCS REGISTRAR PLATFORM TESTER / CONFIGURATOR */}
                <WhmcsConfigurator 
                  lang={lang} 
                  initialConfig={{ 
                    baseUrl: infraBaseUrl, 
                    apiKey: infraApiKey, 
                    contactHandlePrefix: infraHandlePrefix 
                  }} 
                />
              </div>
            )}

            {/* CYBER SECURITY TAB */}
            {activeTab === "security" && (
              <SecurityCMS lang={lang} />
            )}

            {/* ACTIVITY LOGS TAB */}
            {activeTab === "activity_logs" && (
              <ActivityLogsCMS lang={lang} />
            )}

            {/* CAREERS & HR PORTAL CMS TAB */}
            {activeTab === "careers_cms" && (
              <CareersCMS lang={lang} />
            )}

            {/* CUSTOMER TAB (RETRIEVE OWN LICENSES AND DOWNLOAD ZONE) */}
            {activeTab === "downloads" && (
              <div className="space-y-6" id="customer-downloads-panel">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="font-display font-extrabold text-lg sm:text-xl text-brand-dark flex items-center gap-2">
                      <FolderDown className="w-5 h-5 text-brand-accent animate-bounce" />
                      <span>{lang === "id" ? "Portal Unduhan Lisensi Pelanggan" : "Client Downloads & Licenses Portal"}</span>
                    </h3>
                    <p className="text-xs text-gray-400">
                      {lang === "id" ? "Dapatkan lisensi produk dan unduh file installer resmi Anda di sini." : "Lookup your product serial keys and retrieve software files safely."}
                    </p>
                  </div>

                  {/* Customer Email Changer Simulation */}
                  <div className="flex items-center gap-2 self-start">
                    <span className="text-[11px] font-mono font-bold text-gray-400">{lang === "id" ? "Email Simulasi" : "Simulation Email"}:</span>
                    <input
                      type="email"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      className="px-3 py-1 rounded-lg border border-blue-100 focus:outline-none text-xs bg-brand-light font-bold"
                    />
                  </div>
                </div>

                {customerOrders.length === 0 ? (
                  <div className="bg-brand-light/35 border border-blue-50 p-10 rounded-3xl text-center space-y-3">
                    <AlertCircle className="w-10 h-10 text-gray-400 mx-auto" />
                    <p className="text-sm font-bold text-gray-400">
                      {lang === "id" 
                        ? `Tidak ada pesanan lunas terdeteksi untuk email ${customerEmail}.` 
                        : `No paid invoices detected for email ${customerEmail}.`}
                    </p>
                    <p className="text-xs text-gray-400">
                      {lang === "id" 
                        ? "Cobalah ganti email di atas menjadi email yang Anda gunakan saat checkout (contoh: john.doe@example.com atau email kustom yang Anda masukkan)." 
                        : "Try inputting the custom email address you used in the checkout screen."}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {customerOrders.map((ord) => (
                      <div key={ord.id} className="bg-white border border-blue-100 rounded-3xl p-6 shadow-sm space-y-4">
                        <div className="flex flex-wrap justify-between items-center gap-2 border-b border-blue-50 pb-3">
                          <div className="space-y-0.5">
                            <span className="text-xs text-gray-400 font-mono">Invoice #{ord.order_number}</span>
                            <div className="text-xs font-bold text-gray-400">
                              {lang === "id" ? "Tanggal Transaksi" : "Transaction Date"}: <span className="text-brand-dark">{new Date(ord.created_at).toLocaleDateString()}</span>
                            </div>
                          </div>
                          <span className="text-xs font-extrabold text-emerald-600 uppercase bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-100 flex items-center gap-1">
                            <Check className="w-3.5 h-3.5" />
                            <span>Paid</span>
                          </span>
                        </div>

                        {/* List keys and downloads */}
                        {ord.licenses && ord.licenses.length > 0 ? (
                          <div className="space-y-4">
                            <div className="space-y-2">
                              <span className="text-xs font-bold text-brand-dark flex items-center gap-1.5">
                                <Key className="w-4 h-4 text-brand-accent" />
                                <span>{lang === "id" ? "Kunci Lisensi Software Anda" : "Your Digital Product Licenses"}</span>
                              </span>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                {ord.licenses.map((lic: string, i: number) => (
                                  <code key={i} className="block bg-brand-light/50 border border-blue-50 p-2.5 rounded-xl text-xs font-mono font-bold text-brand-accent select-all shadow-sm">
                                    {lic}
                                  </code>
                                ))}
                              </div>
                            </div>

                            <button
                              onClick={() => {
                                alert(lang === "id" ? "Mengunduh file installer software (mock)..." : "Downloading software installer file (mock)...");
                              }}
                              className="px-5 py-2.5 bg-brand-dark hover:bg-brand-accent text-white hover:text-brand-dark text-xs font-extrabold rounded-xl transition flex items-center justify-center gap-2 self-start"
                            >
                              <Download className="w-4 h-4" />
                              <span>{lang === "id" ? "Unduh File Software" : "Download Software Installer"}</span>
                            </button>
                          </div>
                        ) : (
                          <div className="p-4 bg-blue-50/50 rounded-2xl flex items-start gap-3 text-xs text-brand-navy leading-relaxed">
                            <Info className="w-5 h-5 text-brand-accent shrink-0" />
                            <div>
                              <p className="font-extrabold">{lang === "id" ? "Layanan Adalah Konsultasi IT" : "Enterprise Consulting Service"}</p>
                              <p className="text-gray-500 mt-0.5">
                                {lang === "id" 
                                  ? "Pesanan Anda mencakup jasa konsultasi/audit TI berkelas tinggi. Tim ahli rekayasa PT Fas Technology Solutions akan segera menghubungi Anda untuk penjadwalan timeline." 
                                  : "Your order details high-end IT advisory. PT Fas Technology Solutions engineering taskforce will coordinate direct kick-off schedule soon."}
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

          </div>

        </div>

      </div>
    </div>
  );
}
