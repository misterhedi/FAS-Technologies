import React, { useState, useEffect } from "react";
import { 
  FileText, 
  Search, 
  Trash2, 
  RefreshCw, 
  Download, 
  ShieldAlert, 
  User, 
  Calendar,
  AlertTriangle,
  CheckCircle,
  Info
} from "lucide-react";

interface ActivityLog {
  id: string;
  timestamp: string;
  user_email: string;
  user_name: string;
  user_role: string;
  action: string;
  details: string;
  severity: "info" | "warning" | "danger" | "success";
}

interface ActivityLogsCMSProps {
  lang: "id" | "en";
}

export default function ActivityLogsCMS({ lang }: ActivityLogsCMSProps) {
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [severityFilter, setSeverityFilter] = useState<string>("all");
  const [roleFilter, setRoleFilter] = useState<string>("all");

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/activity-logs");
      if (res.ok) {
        const data = await res.json();
        setLogs(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
    
    // Listen to custom event for real-time updates when admin takes actions
    const handleDbUpdate = () => {
      fetchLogs();
    };
    
    window.addEventListener("db-updated", handleDbUpdate);
    return () => {
      window.removeEventListener("db-updated", handleDbUpdate);
    };
  }, []);

  const handleClearLogs = async () => {
    const confirmMsg = lang === "id" 
      ? "Apakah Anda yakin ingin menghapus seluruh riwayat log audit ini?" 
      : "Are you sure you want to clear the entire audit log history?";
    if (!confirm(confirmMsg)) return;

    try {
      const res = await fetch("/api/activity-logs/clear", { method: "POST" });
      if (res.ok) {
        fetchLogs();
        window.dispatchEvent(new Event("db-updated"));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleExportCSV = () => {
    try {
      let csvContent = "data:text/csv;charset=utf-8,";
      csvContent += "ID,Timestamp,Email,Name,Role,Action,Details,Severity\n";
      
      logs.forEach((log) => {
        const row = [
          log.id,
          log.timestamp,
          `"${log.user_email}"`,
          `"${log.user_name}"`,
          `"${log.user_role}"`,
          `"${log.action.replace(/"/g, '""')}"`,
          `"${log.details.replace(/"/g, '""')}"`,
          log.severity
        ].join(",");
        csvContent += row + "\n";
      });

      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", `pt-fas-activity-audit-log-${Date.now()}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error(err);
    }
  };

  // Filter logs
  const filteredLogs = logs.filter(log => {
    const matchesSearch = 
      log.action.toLowerCase().includes(search.toLowerCase()) ||
      log.details.toLowerCase().includes(search.toLowerCase()) ||
      log.user_email.toLowerCase().includes(search.toLowerCase()) ||
      log.user_name.toLowerCase().includes(search.toLowerCase());
      
    const matchesSeverity = severityFilter === "all" || log.severity === severityFilter;
    const matchesRole = roleFilter === "all" || log.user_role === roleFilter;

    return matchesSearch && matchesSeverity && matchesRole;
  });

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case "danger":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-50 border border-rose-150 text-rose-600">
            <ShieldAlert className="w-3 h-3" />
            <span>High/Critical</span>
          </span>
        );
      case "warning":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 border border-amber-150 text-amber-600">
            <AlertTriangle className="w-3 h-3" />
            <span>Warning</span>
          </span>
        );
      case "success":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 border border-emerald-150 text-emerald-600">
            <CheckCircle className="w-3 h-3" />
            <span>Success</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-sky-50 border border-sky-150 text-sky-600">
            <Info className="w-3 h-3" />
            <span>Info</span>
          </span>
        );
    }
  };

  // Unique roles in logs for filtering
  const uniqueRoles = Array.from(new Set(logs.map(l => l.user_role)));

  return (
    <div className="bg-white border border-blue-50 rounded-[2rem] p-6 shadow-sm space-y-6" id="activity-logs-cms-root">
      
      {/* Tab Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-blue-50">
        <div className="space-y-1">
          <h3 className="font-display font-extrabold text-xl text-brand-dark flex items-center gap-2">
            <FileText className="w-5.5 h-5.5 text-brand-dark" />
            <span>{lang === "id" ? "Log Audit Aktivitas Administratif" : "Administrative Activity Audit Logs"}</span>
          </h3>
          <p className="text-xs text-gray-400">
            {lang === "id" 
              ? "Melacak dan mengaudit seluruh tindakan sensitif administratif PT Fas Technology Solutions demi pertanggungjawaban." 
              : "Track and audit all sensitive administrative operations across PT Fas Technology Solutions platforms for zero-trust governance."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={fetchLogs}
            disabled={loading}
            className="p-2.5 rounded-xl border border-blue-100 hover:bg-brand-light text-brand-dark transition-all duration-150 flex items-center gap-1.5 text-xs font-bold cursor-pointer disabled:opacity-50"
            title={lang === "id" ? "Muat Ulang" : "Reload"}
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            <span>{lang === "id" ? "Segarkan" : "Refresh"}</span>
          </button>

          <button
            onClick={handleExportCSV}
            disabled={logs.length === 0}
            className="px-4 py-2.5 rounded-xl border border-blue-100 hover:bg-brand-light text-brand-dark transition-all duration-150 flex items-center gap-1.5 text-xs font-bold cursor-pointer disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={handleClearLogs}
            disabled={logs.length === 0}
            className="px-4 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl border border-rose-150 transition-all duration-150 flex items-center gap-1.5 text-xs font-black cursor-pointer disabled:opacity-50"
          >
            <Trash2 className="w-4 h-4" />
            <span>{lang === "id" ? "Bersihkan Log" : "Clear History"}</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Panel */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 bg-brand-light/35 p-4 rounded-2xl border border-blue-50">
        
        {/* Search Input */}
        <div className="space-y-1 sm:col-span-2">
          <label className="text-[10px] font-black uppercase tracking-wider text-gray-400 pl-1">
            {lang === "id" ? "Cari Log" : "Search Query"}
          </label>
          <div className="relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder={lang === "id" ? "Cari tindakan, email, nama..." : "Search actions, details, email..."}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9.5 pr-4 py-2 rounded-xl border border-blue-100 bg-white text-xs font-medium focus:outline-none focus:ring-1 focus:ring-brand-accent transition"
            />
          </div>
        </div>

        {/* Severity Filter */}
        <div className="space-y-1">
          <label className="text-[10px] font-black uppercase tracking-wider text-gray-400 pl-1">
            {lang === "id" ? "Tingkat Bahaya" : "Severity Type"}
          </label>
          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="w-full px-3.5 py-2 rounded-xl border border-blue-100 bg-white text-xs font-semibold focus:outline-none"
          >
            <option value="all">{lang === "id" ? "Semua Tingkat" : "All Severities"}</option>
            <option value="success">{lang === "id" ? "Success / Berhasil" : "Success"}</option>
            <option value="info">{lang === "id" ? "Info / Standar" : "Info"}</option>
            <option value="warning">{lang === "id" ? "Warning / Peringatan" : "Warning"}</option>
            <option value="danger">{lang === "id" ? "High / Sensitif" : "High/Critical"}</option>
          </select>
        </div>

        {/* Role Filter */}
        <div className="space-y-1">
          <label className="text-[10px] font-black uppercase tracking-wider text-gray-400 pl-1">
            {lang === "id" ? "Filter Peran" : "Actor Role"}
          </label>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="w-full px-3.5 py-2 rounded-xl border border-blue-100 bg-white text-xs font-semibold focus:outline-none"
          >
            <option value="all">{lang === "id" ? "Semua Peran" : "All Roles"}</option>
            {uniqueRoles.map((role) => (
              <option key={role} value={role}>{role}</option>
            ))}
          </select>
        </div>

      </div>

      {/* Logs Table Area */}
      {loading ? (
        <div className="py-24 text-center">
          <RefreshCw className="w-8 h-8 text-brand-accent animate-spin mx-auto mb-2" />
          <p className="text-xs text-gray-400 font-bold">{lang === "id" ? "Memuat log audit..." : "Retrieving system logs..."}</p>
        </div>
      ) : filteredLogs.length === 0 ? (
        <div className="bg-brand-light/35 border border-blue-50 p-12 rounded-3xl text-center space-y-3">
          <FileText className="w-12 h-12 text-gray-300 mx-auto" />
          <p className="text-sm font-bold text-gray-400">
            {lang === "id" ? "Tidak ada log audit aktivitas yang cocok." : "No activity logs matched your filter."}
          </p>
          <p className="text-xs text-gray-400">
            {lang === "id" 
              ? "Semua aktivitas administratif baru akan tercatat di sini secara real-time." 
              : "All new administrative interactions will be populated here automatically."}
          </p>
        </div>
      ) : (
        <div className="border border-blue-100 rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-brand-dark text-white text-[10px] font-black tracking-widest uppercase">
                  <th className="py-3.5 px-4">{lang === "id" ? "Waktu" : "Timestamp"}</th>
                  <th className="py-3.5 px-4">{lang === "id" ? "Operator" : "Administrator"}</th>
                  <th className="py-3.5 px-4">{lang === "id" ? "Tindakan" : "Action"}</th>
                  <th className="py-3.5 px-4">{lang === "id" ? "Rincian Detail" : "Activity Details"}</th>
                  <th className="py-3.5 px-4">{lang === "id" ? "Tingkat" : "Severity"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-blue-50">
                {filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-brand-light/20 transition-all duration-100 text-xs">
                    
                    {/* Timestamp */}
                    <td className="py-4 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-1.5 text-gray-600 font-semibold">
                        <Calendar className="w-3.5 h-3.5 text-brand-accent" />
                        <span>{new Date(log.timestamp).toLocaleDateString()}</span>
                        <span className="text-gray-400 text-[11px] font-mono font-medium">
                          {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                        </span>
                      </div>
                    </td>

                    {/* Operator */}
                    <td className="py-4 px-4">
                      <div className="space-y-0.5">
                        <div className="font-extrabold text-brand-dark flex items-center gap-1">
                          <User className="w-3.5 h-3.5 text-brand-navy" />
                          <span>{log.user_name}</span>
                        </div>
                        <div className="text-[10px] font-mono text-gray-400 font-semibold">
                          {log.user_email} • <span className="text-brand-accent font-bold">{log.user_role}</span>
                        </div>
                      </div>
                    </td>

                    {/* Action */}
                    <td className="py-4 px-4 whitespace-nowrap">
                      <span className="font-bold text-brand-navy bg-brand-light border border-blue-100 px-2.5 py-1.5 rounded-lg">
                        {log.action}
                      </span>
                    </td>

                    {/* Details */}
                    <td className="py-4 px-4 min-w-[250px] leading-relaxed text-gray-500 font-medium">
                      {log.details}
                    </td>

                    {/* Severity Badges */}
                    <td className="py-4 px-4 whitespace-nowrap">
                      {getSeverityBadge(log.severity)}
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          <div className="bg-brand-light/35 border-t border-blue-50 px-4 py-3 flex justify-between items-center text-[10px] font-bold text-gray-400 uppercase tracking-wider">
            <span>{filteredLogs.length} {lang === "id" ? "log ditampilkan" : "logs shown"}</span>
            <span>PT Fas Technology Solutions Security Audit Suite v2.6</span>
          </div>
        </div>
      )}

    </div>
  );
}
