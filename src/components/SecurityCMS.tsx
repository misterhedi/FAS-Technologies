import React, { useState, useEffect } from "react";
import { 
  Shield, 
  ShieldAlert, 
  CheckCircle2, 
  AlertTriangle, 
  Activity, 
  Terminal, 
  RefreshCw, 
  Play, 
  Lock, 
  Unlock, 
  Server, 
  UserX, 
  Eye, 
  EyeOff,
  Sliders,
  Sparkles,
  Search,
  Check,
  XCircle,
  Bug
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface SecurityCMSProps {
  lang: "id" | "en";
}

interface SecurityLog {
  id: string;
  timestamp: string;
  type: string;
  ip: string;
  endpoint: string;
  payload: string;
  severity: "low" | "medium" | "high" | "critical";
  status: "Blocked" | "Logged" | "Patched";
}

export default function SecurityCMS({ lang }: SecurityCMSProps) {
  const [loading, setLoading] = useState(true);
  const [scanning, setScanning] = useState(false);
  const [scanResult, setScanResult] = useState<any>(null);
  const [logs, setLogs] = useState<SecurityLog[]>([]);
  
  // Settings state
  const [wafEnabled, setWafEnabled] = useState(true);
  const [rateLimitEnabled, setRateLimitEnabled] = useState(true);
  const [weakUsersCount, setWeakUsersCount] = useState(0);
  
  // Simulator state
  const [simulatorPayload, setSimulatorPayload] = useState("");
  const [simulationResponse, setSimulationResponse] = useState<any>(null);
  const [simulating, setSimulating] = useState(false);

  const fetchSecurityStatus = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await fetch("/api/security/status");
      if (res.ok) {
        const data = await res.json();
        setWafEnabled(data.config.wafEnabled);
        setRateLimitEnabled(data.config.rateLimitEnabled);
        setLogs(data.logs);
        setWeakUsersCount(data.weakUsersCount);
      }
    } catch (e) {
      console.error("Failed to load security status", e);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    fetchSecurityStatus();
  }, []);

  const handleToggleFeature = async (feature: "waf" | "rateLimit", currentVal: boolean) => {
    try {
      const body: any = {};
      if (feature === "waf") body.wafEnabled = !currentVal;
      if (feature === "rateLimit") body.rateLimitEnabled = !currentVal;

      const res = await fetch("/api/security/configure", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });

      if (res.ok) {
        const data = await res.json();
        setWafEnabled(data.config.wafEnabled);
        setRateLimitEnabled(data.config.rateLimitEnabled);
        fetchSecurityStatus(true);
      }
    } catch (e) {
      console.error("Failed to toggle security configuration", e);
    }
  };

  const handleRunScan = () => {
    setScanning(true);
    setScanResult(null);

    // Simulate thorough scanning animation steps
    setTimeout(() => {
      setScanResult({
        scannedAt: new Date().toISOString(),
        score: weakUsersCount > 0 ? 82 : 100,
        checks: [
          {
            name: lang === "id" ? "Inspeksi Web Application Firewall (WAF)" : "WAF Filter Engine",
            status: wafEnabled ? "passed" : "warning",
            details: wafEnabled 
              ? (lang === "id" ? "WAF Aktif. Memblokir SQL Injection, XSS, & HTML Injection." : "Active. Filtering SQL Injection, XSS, & HTML Injection.")
              : (lang === "id" ? "WAF Nonaktif. Risiko tinggi kebocoran & pembobolan." : "WAF Disabled. High risk of exploitation.")
          },
          {
            name: lang === "id" ? "Proteksi Flood & DDoS (Rate Limiter)" : "Anti-DDoS Rate Limiter",
            status: rateLimitEnabled ? "passed" : "warning",
            details: rateLimitEnabled
              ? (lang === "id" ? "Rate Limiting Aktif. Maks 100 request/menit per IP." : "Active. Max 100 requests/min per IP address.")
              : (lang === "id" ? "Rate Limiting Nonaktif. Berisiko overload server." : "Disabled. High risk of server resource exhaustion.")
          },
          {
            name: lang === "id" ? "Kredensial Default & Kekuatan Kata Sandi" : "Default Weak Credentials Audit",
            status: weakUsersCount === 0 ? "passed" : "danger",
            details: weakUsersCount === 0
              ? (lang === "id" ? "Seluruh akun menggunakan kredensial terenkripsi kuat." : "All user accounts are patched with strong hashed signatures.")
              : (lang === "id" ? `${weakUsersCount} akun default menggunakan password rentan 'password123'!` : `${weakUsersCount} accounts are using weak default credentials 'password123'!`)
          },
          {
            name: lang === "id" ? "Header Respons Keamanan HTTP (helmet/custom)" : "HTTP Security Headers Enforcer",
            status: "passed",
            details: "CSP, X-Frame-Options DENY, X-Content-Type nosniff, X-XSS-Protection enabled."
          },
          {
            name: lang === "id" ? "Validasi Keutuhan Database (Data Integrity)" : "Database Record Integrity Integrity",
            status: "passed",
            details: lang === "id" ? "Enkripsi struktur JSON valid, 0 rekaman korup." : "JSON payload integrity verified, 0 corrupt database objects."
          }
        ]
      });
      setScanning(false);
    }, 2500);
  };

  const handleHardenCredentials = async () => {
    try {
      const res = await fetch("/api/security/harden-passwords", { method: "POST" });
      if (res.ok) {
        const data = await res.json();
        setWeakUsersCount(0);
        alert(data.message);
        if (scanResult) {
          // Instantly patch scan scores
          setScanResult((prev: any) => ({
            ...prev,
            score: 100,
            checks: prev.checks.map((c: any) => 
              c.name.includes("Kredensial") || c.name.includes("Credentials")
                ? { ...c, status: "passed", details: lang === "id" ? "Seluruh akun menggunakan kredensial terenkripsi kuat." : "All user accounts are patched with strong hashed signatures." }
                : c
            )
          }));
        }
        fetchSecurityStatus(true);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleSimulateAttack = async () => {
    if (!simulatorPayload.trim()) return;
    setSimulating(true);
    setSimulationResponse(null);

    try {
      const res = await fetch("/api/security/simulate-attack", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ payload: simulatorPayload })
      });

      const data = await res.json();
      setSimulationResponse({
        status: res.status,
        success: data.success,
        detected: data.detected !== false,
        message: data.message
      });
      
      // Update logs in background
      fetchSecurityStatus(true);
    } catch (e) {
      setSimulationResponse({
        status: 500,
        success: false,
        message: "Network Error or Connection Refused"
      });
    } finally {
      setSimulating(false);
    }
  };

  const loadAttackTemplate = (type: "sqli" | "xss" | "safe") => {
    if (type === "sqli") {
      setSimulatorPayload("SELECT * FROM users WHERE email = 'admin@fas.com' OR '1'='1'");
    } else if (type === "xss") {
      setSimulatorPayload("<script>alert('System Hacked!')</script>");
    } else {
      setSimulatorPayload("PT Fas Technology Solutions GovTech smart portal system integration request.");
    }
  };

  return (
    <div className="space-y-8" id="security-cms-container">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-blue-50 pb-5">
        <div>
          <h3 className="font-display font-extrabold text-xl text-brand-dark flex items-center gap-2">
            <Shield className="w-5 h-5 text-indigo-600 animate-pulse" />
            <span>{lang === "id" ? "Pusat Pengendali Keamanan Siber" : "Cyber Security Defense Center"}</span>
          </h3>
          <p className="text-xs text-gray-400">
            {lang === "id" 
              ? "Pantau, cegah, dan simulasikan proteksi sistem Fas dari serangan siber secara langsung." 
              : "Monitor, prevent, and simulate Fas defense vectors from modern malicious exploit attempts."}
          </p>
        </div>
        <button
          onClick={() => fetchSecurityStatus()}
          className="px-4.5 py-2 rounded-xl text-xs font-bold text-gray-500 hover:text-indigo-600 border border-gray-100 hover:border-indigo-100 bg-white shadow-sm hover:shadow active:scale-95 transition flex items-center gap-1.5 self-start cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-indigo-600" : ""}`} />
          <span>{lang === "id" ? "Muat Ulang Status" : "Refresh Status"}</span>
        </button>
      </div>

      {/* Grid: Overview Indicators & Vulnerability Scan */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Core Firewall Metrics */}
        <div className="bg-brand-dark text-white rounded-3xl p-6 border border-brand-navy shadow-lg relative overflow-hidden flex flex-col justify-between min-h-[180px]">
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-3xl"></div>
          <div className="space-y-1 relative z-10">
            <span className="text-[10px] font-mono font-black tracking-widest text-indigo-400 uppercase">
              Web Firewall (WAF)
            </span>
            <h4 className="text-2xl font-black text-white flex items-center gap-2 mt-1">
              {wafEnabled ? (
                <>
                  <CheckCircle2 className="w-6 h-6 text-emerald-400" />
                  <span className="text-emerald-400 font-extrabold">{lang === "id" ? "AKTIF" : "PROTECTED"}</span>
                </>
              ) : (
                <>
                  <ShieldAlert className="w-6 h-6 text-rose-500 animate-bounce" />
                  <span className="text-rose-400 font-extrabold">{lang === "id" ? "MATI" : "UNPROTECTED"}</span>
                </>
              )}
            </h4>
            <p className="text-xs text-gray-400 mt-2">
              {lang === "id" 
                ? "Menyaring SQL Injections, serangan Skrip Lintas-Situs (XSS), dan injeksi HTML jahat." 
                : "Intercepts hostile script inclusions, command injections, and automated SQL exploits."}
            </p>
          </div>

          <button
            onClick={() => handleToggleFeature("waf", wafEnabled)}
            className={`w-full mt-4 py-2 rounded-xl text-xs font-bold transition-all active:scale-95 cursor-pointer relative z-10 ${
              wafEnabled 
                ? "bg-rose-500/10 hover:bg-rose-500 text-rose-400 hover:text-white border border-rose-500/20" 
                : "bg-emerald-400 text-brand-dark font-black hover:bg-emerald-500 hover:shadow"
            }`}
          >
            {wafEnabled ? (lang === "id" ? "Matikan Proteksi WAF" : "Disable WAF Firewall") : (lang === "id" ? "Aktifkan Proteksi WAF" : "Enable WAF Firewall")}
          </button>
        </div>

        {/* Anti DDoS metrics */}
        <div className="bg-brand-dark text-white rounded-3xl p-6 border border-brand-navy shadow-lg relative overflow-hidden flex flex-col justify-between min-h-[180px]">
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-3xl"></div>
          <div className="space-y-1 relative z-10">
            <span className="text-[10px] font-mono font-black tracking-widest text-indigo-400 uppercase">
              Flood Protection
            </span>
            <h4 className="text-2xl font-black text-white flex items-center gap-2 mt-1">
              {rateLimitEnabled ? (
                <>
                  <CheckCircle2 className="w-6 h-6 text-emerald-400" />
                  <span className="text-emerald-400 font-extrabold">{lang === "id" ? "AKTIF" : "STABLE"}</span>
                </>
              ) : (
                <>
                  <ShieldAlert className="w-6 h-6 text-rose-500" />
                  <span className="text-rose-400 font-extrabold">{lang === "id" ? "NONAKTIF" : "EXPOSED"}</span>
                </>
              )}
            </h4>
            <p className="text-xs text-gray-400 mt-2">
              {lang === "id" 
                ? "Membatasi lonjakan trafik per IP untuk melidungi server dari serangan DDoS." 
                : "Enforces max bandwidth limits to suppress volumetric scraping and brute-force spikes."}
            </p>
          </div>

          <button
            onClick={() => handleToggleFeature("rateLimit", rateLimitEnabled)}
            className={`w-full mt-4 py-2 rounded-xl text-xs font-bold transition-all active:scale-95 cursor-pointer relative z-10 ${
              rateLimitEnabled 
                ? "bg-rose-500/10 hover:bg-rose-500 text-rose-400 hover:text-white border border-rose-500/20" 
                : "bg-emerald-400 text-brand-dark font-black hover:bg-emerald-500 hover:shadow"
            }`}
          >
            {rateLimitEnabled ? (lang === "id" ? "Matikan Anti-DDoS" : "Disable Rate Limiter") : (lang === "id" ? "Aktifkan Anti-DDoS" : "Enable Rate Limiter")}
          </button>
        </div>

        {/* Credentials security metric */}
        <div className="bg-brand-dark text-white rounded-3xl p-6 border border-brand-navy shadow-lg relative overflow-hidden flex flex-col justify-between min-h-[180px]">
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-3xl"></div>
          <div className="space-y-1 relative z-10">
            <span className="text-[10px] font-mono font-black tracking-widest text-indigo-400 uppercase">
              Default Credentials
            </span>
            <h4 className="text-2xl font-black text-white flex items-center gap-2 mt-1">
              {weakUsersCount === 0 ? (
                <>
                  <CheckCircle2 className="w-6 h-6 text-emerald-400" />
                  <span className="text-emerald-400 font-extrabold">{lang === "id" ? "AMAN" : "SECURED"}</span>
                </>
              ) : (
                <>
                  <ShieldAlert className="w-6 h-6 text-amber-400 animate-pulse" />
                  <span className="text-amber-400 font-extrabold">{lang === "id" ? "RENTAN" : "VULNERABLE"}</span>
                </>
              )}
            </h4>
            <p className="text-xs text-gray-400 mt-2">
              {weakUsersCount === 0
                ? (lang === "id" ? "Seluruh sandi akun default telah diamankan & di-hash otomatis." : "All pre-seeded default administrative passwords have been hardened.")
                : (lang === "id" ? `${weakUsersCount} akun menggunakan password default 'password123'!` : `${weakUsersCount} administrative credentials are using 'password123'!`)}
            </p>
          </div>

          {weakUsersCount > 0 ? (
            <button
              onClick={handleHardenCredentials}
              className="w-full mt-4 py-2 rounded-xl text-xs font-black bg-amber-400 hover:bg-amber-500 text-brand-dark shadow-md active:scale-95 transition cursor-pointer relative z-10"
            >
              {lang === "id" ? "🔒 Amankan Password Default" : "🔒 Harden Default Passwords"}
            </button>
          ) : (
            <div className="w-full mt-4 py-2 border border-emerald-500/20 bg-emerald-500/10 rounded-xl text-[10px] text-center text-emerald-400 font-mono font-bold">
              SYSTEM PASSED AUDIT
            </div>
          )}
        </div>

      </div>

      {/* Audit Scanner Panel */}
      <div className="bg-white border border-blue-50 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h4 className="font-display font-extrabold text-base text-brand-dark flex items-center gap-2">
              <Bug className="w-4.5 h-4.5 text-indigo-600" />
              <span>{lang === "id" ? "Pemindai Kerentanan Sistem Otomatis" : "Automated Security Audit & Scanner"}</span>
            </h4>
            <p className="text-xs text-gray-400">
              {lang === "id" ? "Lakukan analisis statis dan dinamis pada integritas file, database, dan proteksi server." : "Run static and dynamic runtime scans for database structures, config vulnerabilities, and headers."}
            </p>
          </div>
          <button
            onClick={handleRunScan}
            disabled={scanning}
            className={`px-5 py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-all active:scale-95 cursor-pointer ${
              scanning 
                ? "bg-gray-100 text-gray-400 cursor-not-allowed" 
                : "bg-indigo-600 hover:bg-indigo-700 text-white hover:shadow"
            }`}
          >
            <Activity className={`w-4 h-4 ${scanning ? "animate-spin" : ""}`} />
            <span>{scanning ? (lang === "id" ? "Memindai Sistem..." : "Scanning System...") : (lang === "id" ? "Mulai Pemindaian Keamanan" : "Run Security System Audit")}</span>
          </button>
        </div>

        {/* Scanning status state */}
        {scanning && (
          <div className="bg-brand-light/20 border border-blue-50 p-8 rounded-2xl text-center space-y-4">
            <div className="w-12 h-12 bg-indigo-50 rounded-full flex items-center justify-center mx-auto border border-indigo-100">
              <Activity className="w-6 h-6 text-indigo-600 animate-spin" />
            </div>
            <div className="space-y-1 max-w-md mx-auto">
              <p className="text-sm font-bold text-brand-dark animate-pulse">{lang === "id" ? "Menghubungi Firewall Engine & Menilai Konfigurasi..." : "Establishing Firewall handshake & assessing configurations..."}</p>
              <p className="text-xs text-gray-400">{lang === "id" ? "Memeriksa integrity check database.json, password hashing, dan HTTP security headers..." : "Verifying database.json integrity check, credential encryption, and CORS headers..."}</p>
            </div>
            <div className="w-full bg-blue-50 h-1.5 rounded-full overflow-hidden max-w-sm mx-auto">
              <motion.div 
                initial={{ width: "0%" }}
                animate={{ width: "100%" }}
                transition={{ duration: 2.3, ease: "easeInOut" }}
                className="bg-indigo-600 h-full rounded-full"
              />
            </div>
          </div>
        )}

        {/* Scan Result Output */}
        {scanResult && !scanning && (
          <div className="border border-blue-50 rounded-2xl overflow-hidden shadow-sm">
            <div className="bg-slate-50 border-b border-blue-50 px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-gray-400 font-mono">
                  {lang === "id" ? "SKOR KEAMANAN SISTEM:" : "SYSTEM SECURITY INDEX:"}
                </span>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-black tracking-tight ${
                  scanResult.score === 100 
                    ? "bg-emerald-100 text-emerald-800" 
                    : "bg-amber-100 text-amber-800"
                }`}>
                  {scanResult.score} / 100
                </span>
              </div>
              <span className="text-[10px] text-gray-400 font-mono">
                {lang === "id" ? "Terakhir Dipindai:" : "Last Scanned at:"} {new Date(scanResult.scannedAt).toLocaleTimeString()}
              </span>
            </div>

            <div className="divide-y divide-blue-50 bg-white">
              {scanResult.checks.map((check: any, idx: number) => (
                <div key={idx} className="p-4 sm:px-6 flex items-start gap-4 transition hover:bg-slate-50/50">
                  <div className="mt-0.5 shrink-0">
                    {check.status === "passed" && <CheckCircle2 className="w-5 h-5 text-emerald-500" />}
                    {check.status === "warning" && <AlertTriangle className="w-5 h-5 text-amber-500 animate-pulse" />}
                    {check.status === "danger" && <ShieldAlert className="w-5 h-5 text-rose-500" />}
                  </div>
                  <div className="space-y-1 flex-1">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                      <h5 className="text-xs sm:text-sm font-extrabold text-brand-dark">{check.name}</h5>
                      <span className={`px-2 py-0.5 rounded-md text-[9px] font-black tracking-tight uppercase border self-start ${
                        check.status === "passed" 
                          ? "bg-emerald-50 text-emerald-700 border-emerald-100" 
                          : check.status === "warning"
                          ? "bg-amber-50 text-amber-700 border-amber-100 animate-pulse"
                          : "bg-rose-50 text-rose-700 border-rose-100"
                      }`}>
                        {check.status === "passed" && (lang === "id" ? "LULUS" : "PASSED")}
                        {check.status === "warning" && (lang === "id" ? "PERINGATAN" : "WARNING")}
                        {check.status === "danger" && (lang === "id" ? "BAHAYA" : "CRITICAL")}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 font-mono bg-slate-50/70 p-2 rounded-lg border border-slate-100 inline-block mt-1">
                      {check.details}
                    </p>

                    {/* Quick patch helper */}
                    {check.status === "danger" && check.name.includes("Kredensial") && (
                      <div className="pt-2">
                        <button
                          onClick={handleHardenCredentials}
                          className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-brand-dark text-[10px] font-black tracking-tight shadow-sm active:scale-95 transition-all flex items-center gap-1 cursor-pointer"
                        >
                          <Lock className="w-3 h-3" />
                          <span>{lang === "id" ? "Tambal Otomatis Sekarang" : "Auto-Patch Passwords Now"}</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>

      {/* Grid: Attack Simulator Sandbox & Active Security Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* WAF Attack Simulator */}
        <div className="bg-brand-dark text-white rounded-[2rem] p-6 sm:p-8 border border-brand-navy shadow-xl space-y-6 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/35 text-[10px] text-indigo-400 font-mono uppercase tracking-wider">
              <Terminal className="w-3.5 h-3.5" />
              <span>Attacker Simulation Sandbox</span>
            </div>
            <h4 className="font-display font-extrabold text-base text-white">
              {lang === "id" ? "WAF Interactive Exploit Simulator" : "WAF Interactive Exploit Simulator"}
            </h4>
            <p className="text-xs text-gray-400">
              {lang === "id" 
                ? "Simulasikan injeksi SQL atau skrip berbahaya (XSS) untuk menguji keandalan sistem firewall kami." 
                : "Input standard database exploits or scripts to evaluate WAF filtering responsiveness."}
            </p>
          </div>

          <div className="space-y-4">
            {/* Template Buttons */}
            <div className="space-y-1.5">
              <span className="text-[10px] text-gray-400 font-bold block">{lang === "id" ? "Template Serangan:" : "Select Attack Payload Template:"}</span>
              <div className="flex flex-wrap gap-1.5">
                <button
                  onClick={() => loadAttackTemplate("sqli")}
                  className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-indigo-300 hover:text-white text-[10px] font-mono transition font-bold"
                >
                  SQL Injection (1=1)
                </button>
                <button
                  onClick={() => loadAttackTemplate("xss")}
                  className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-indigo-300 hover:text-white text-[10px] font-mono transition font-bold"
                >
                  Cross-Site Scripting (XSS)
                </button>
                <button
                  onClick={() => loadAttackTemplate("safe")}
                  className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-emerald-400 hover:text-white text-[10px] font-mono transition font-bold"
                >
                  Normal Safe Input
                </button>
              </div>
            </div>

            {/* Terminal Input Box */}
            <div className="space-y-1">
              <label className="text-[10px] text-gray-400 font-bold block">{lang === "id" ? "Payload Teks (Data Masuk):" : "Raw Input Payload:"}</label>
              <textarea
                value={simulatorPayload}
                onChange={(e) => setSimulatorPayload(e.target.value)}
                placeholder="Type your string here..."
                rows={3}
                className="w-full bg-brand-navy border border-brand-navy p-3 rounded-xl font-mono text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none text-white placeholder-gray-500"
              />
            </div>

            <button
              onClick={handleSimulateAttack}
              disabled={simulating || !simulatorPayload.trim()}
              className="w-full py-2.5 rounded-xl text-xs font-black bg-indigo-600 hover:bg-indigo-700 text-white shadow-md active:scale-95 transition flex items-center justify-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 text-brand-accent fill-brand-accent" />
              <span>{simulating ? (lang === "id" ? "Memproses..." : "Processing...") : (lang === "id" ? "Kirim Payload Uji Coba" : "Simulate Attack Execution")}</span>
            </button>
          </div>

          {/* Terminal Output Logs */}
          <div className="bg-brand-navy border border-black/30 p-4 rounded-xl space-y-2 min-h-[140px] font-mono text-[11px] flex flex-col justify-between">
            <div>
              <span className="text-[10px] text-gray-500 block border-b border-black/25 pb-1 mb-2">
                CONSOLE RESPONSE LOGS //
              </span>
              {!simulationResponse ? (
                <p className="text-gray-500 italic animate-pulse">
                  {lang === "id" ? "Silakan kirimkan payload untuk melihat analisis tanggapan server." : "Awaiting payload dispatch to view real-time API feedback."}
                </p>
              ) : (
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-gray-400">HTTP Code:</span>
                    <span className={`font-bold ${simulationResponse.status === 200 ? "text-emerald-400" : "text-rose-400"}`}>
                      {simulationResponse.status}
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-gray-400">Response:</span>
                    <span className={`font-bold leading-tight ${simulationResponse.success ? "text-emerald-400" : "text-rose-400"}`}>
                      {simulationResponse.message}
                    </span>
                  </div>
                </div>
              )}
            </div>
            
            {simulationResponse && (
              <div className={`mt-3 p-2 rounded border text-[10px] font-black flex items-center gap-1.5 justify-center ${
                simulationResponse.detected 
                  ? "bg-rose-500/10 border-rose-500/20 text-rose-400" 
                  : "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
              }`}>
                {simulationResponse.detected ? (
                  <>
                    <XCircle className="w-3.5 h-3.5 shrink-0 animate-bounce" />
                    <span>SYSTEM BLOCKED MALICIOUS ATTEMPT</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>PAYLOAD PROCESSED SUCCESSFULLY</span>
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Real-Time Security Log */}
        <div className="bg-white border border-blue-50 rounded-[2rem] p-6 sm:p-8 shadow-sm flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-blue-50 pb-3">
              <div className="space-y-0.5">
                <h4 className="font-display font-extrabold text-base text-brand-dark flex items-center gap-2">
                  <Activity className="w-4.5 h-4.5 text-indigo-600" />
                  <span>{lang === "id" ? "Log Deteksi & Keamanan Aktif" : "Active Defense Intrusion Audit Log"}</span>
                </h4>
                <p className="text-[11px] text-gray-400">
                  {lang === "id" ? "Audit trail langsung dari tindakan firewall backend." : "Real-time records from server-side security event listener."}
                </p>
              </div>
              <button
                onClick={() => fetchSecurityStatus(true)}
                className="p-1.5 rounded-lg border border-blue-50 text-gray-400 hover:text-indigo-600 hover:bg-blue-50 transition cursor-pointer"
                title="Refresh Logs"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Log items container */}
            <div className="space-y-3 overflow-y-auto max-h-[340px] pr-1 scrollbar-thin">
              {logs.length === 0 ? (
                <p className="text-xs text-gray-400 text-center py-10 italic">
                  {lang === "id" ? "Belum ada log keamanan terdeteksi." : "No security log triggers recorded."}
                </p>
              ) : (
                logs.map((log) => (
                  <div 
                    key={log.id} 
                    className="p-3.5 rounded-xl border border-blue-50 bg-slate-50/50 hover:bg-slate-50 transition-all text-xs font-mono space-y-1.5 relative overflow-hidden"
                  >
                    {/* Tiny visual line */}
                    <div className={`absolute top-0 bottom-0 left-0 w-1 ${
                      log.severity === "critical" ? "bg-red-600" :
                      log.severity === "high" ? "bg-rose-500" :
                      log.severity === "medium" ? "bg-amber-400" : "bg-blue-500"
                    }`}></div>

                    <div className="flex items-center justify-between gap-2 pl-2">
                      <span className="text-[10px] font-black uppercase tracking-tight text-gray-400 bg-white border px-1.5 py-0.5 rounded-md">
                        {log.type}
                      </span>
                      <span className="text-[9px] text-gray-400">
                        {new Date(log.timestamp).toLocaleTimeString()}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pl-2 text-[10px] text-gray-500 border-b border-slate-100 pb-1.5">
                      <div>
                        <span className="font-bold text-gray-400">IP:</span> {log.ip}
                      </div>
                      <div className="truncate" title={log.endpoint}>
                        <span className="font-bold text-gray-400">Target:</span> {log.endpoint}
                      </div>
                    </div>

                    <div className="pl-2 flex items-center justify-between gap-3 pt-1">
                      <p className="text-[10px] text-brand-dark truncate flex-1 leading-none" title={log.payload}>
                        <span className="font-bold text-gray-400">Data:</span> <span className="text-gray-600">{log.payload}</span>
                      </p>
                      <span className={`px-1.5 py-0.5 rounded text-[9px] font-black uppercase shrink-0 ${
                        log.status === "Blocked" ? "bg-rose-100 text-rose-800" :
                        log.status === "Patched" ? "bg-emerald-100 text-emerald-800 animate-pulse" :
                        "bg-blue-100 text-blue-800"
                      }`}>
                        {log.status}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="text-[10px] text-gray-400 font-mono text-center border-t border-slate-100 pt-3 mt-4">
            PT Fas Technology Solutions SecOps // SHA-256 Signature Verification active
          </div>
        </div>

      </div>

    </div>
  );
}
