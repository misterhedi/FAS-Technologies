import React, { useState, useEffect } from "react";
import { 
  Key, 
  Globe, 
  Sliders, 
  Terminal, 
  CheckCircle, 
  AlertCircle, 
  Play, 
  RefreshCw, 
  Info,
  Server,
  User,
  Activity,
  Check
} from "lucide-react";
import { 
  registerDomain, 
  renewDomain, 
  transferDomain, 
  whmcsModuleLogs, 
  RegistrarConfig, 
  WhmcsLogEntry,
  WhmcsService
} from "./WhmcsIntegration";

interface WhmcsConfiguratorProps {
  lang: "id" | "en";
  initialConfig?: RegistrarConfig;
}

export default function WhmcsConfigurator({ lang, initialConfig }: WhmcsConfiguratorProps) {
  // Config states initialized with default values
  const [baseUrl, setBaseUrl] = useState("https://api.fas.co.id/v1");
  const [apiKey, setApiKey] = useState("");
  const [contactHandlePrefix, setContactHandlePrefix] = useState("fash");

  // Sync state if initialConfig is passed from the parent AdminPanel
  useEffect(() => {
    if (initialConfig) {
      if (initialConfig.baseUrl) setBaseUrl(initialConfig.baseUrl);
      if (initialConfig.apiKey) setApiKey(initialConfig.apiKey);
      if (initialConfig.contactHandlePrefix) setContactHandlePrefix(initialConfig.contactHandlePrefix);
    }
  }, [initialConfig]);
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Playground States
  const [activeAction, setActiveAction] = useState<"register" | "renew" | "transfer">("register");
  const [domainName, setDomainName] = useState("contoh-domain.id");
  const [regPeriod, setRegPeriod] = useState(1);
  const [firstName, setFirstName] = useState("Ahmad");
  const [lastName, setLastName] = useState("Kurniawan");
  const [emailAddress, setEmailAddress] = useState("ahmad@kurniawan.id");
  const [userId, setUserId] = useState("128");
  const [authCode, setAuthCode] = useState("EPP-fas-8899");
  
  const [executing, setExecuting] = useState(false);
  const [logs, setLogs] = useState<WhmcsLogEntry[]>([]);

  // Load configuration on mount
  useEffect(() => {
    fetchSettings();
    setLogs([...whmcsModuleLogs]);

    const handleLogAdded = () => {
      setLogs([...whmcsModuleLogs]);
    };
    window.addEventListener("whmcs-log-added", handleLogAdded);
    return () => {
      window.removeEventListener("whmcs-log-added", handleLogAdded);
    };
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/settings");
      if (res.ok) {
        const data = await res.json();
        if (data.registrar_base_url) setBaseUrl(data.registrar_base_url);
        if (data.registrar_api_key) setApiKey(data.registrar_api_key);
        if (data.registrar_handle_prefix) setContactHandlePrefix(data.registrar_handle_prefix);
      }
    } catch (err) {
      console.error("Failed to load WHMCS Registrar API settings", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg(null);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          registrar_base_url: baseUrl,
          registrar_api_key: apiKey,
          registrar_handle_prefix: contactHandlePrefix
        })
      });

      if (res.ok) {
        setSuccessMsg(
          lang === "id"
            ? "Konfigurasi WHMCS Registrar berhasil disimpan!"
            : "WHMCS Registrar configurations successfully saved!"
        );
        setTimeout(() => setSuccessMsg(null), 3000);
      } else {
        throw new Error("Failed to save");
      }
    } catch (err) {
      setErrorMsg(
        lang === "id"
          ? "Gagal menyimpan konfigurasi ke server."
          : "Failed to save configurations to server."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleExecuteHook = async () => {
    setExecuting(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    const config: RegistrarConfig = {
      baseUrl,
      apiKey,
      contactHandlePrefix
    };

    // Instantiate robust WhmcsService class
    const service = new WhmcsService(config);

    try {
      let result;
      if (activeAction === "register") {
        result = await service.registerDomain(
          domainName,
          regPeriod,
          { firstName, lastName, email: emailAddress, userId }
        );
      } else if (activeAction === "renew") {
        result = await service.renewDomain(domainName, regPeriod);
      } else {
        result = await service.transferDomain(
          domainName,
          authCode,
          { firstName, lastName, email: emailAddress, userId }
        );
      }

      setSuccessMsg(
        lang === "id"
          ? `Operasi ${activeAction} sukses dijalankan menggunakan WhmcsService! Log tercatat di local store.`
          : `Operation ${activeAction} successfully executed using WhmcsService! Saved in log store.`
      );
    } catch (err: any) {
      setErrorMsg(err.message || "An error occurred during WhmcsService execution.");
    } finally {
      setExecuting(false);
      setLogs([...whmcsModuleLogs]);
    }
  };

  return (
    <div className="space-y-8" id="whmcs-configurator-cms">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-blue-50 pb-5">
        <div>
          <h3 className="font-display font-extrabold text-lg sm:text-xl text-brand-dark flex items-center gap-2">
            <Sliders className="w-5 h-5 text-brand-accent animate-spin" style={{ animationDuration: '4s' }} />
            <span>
              {lang === "id" ? "Pengaturan Modul Registrar WHMCS" : "WHMCS Registrar Module Administration"}
            </span>
          </h3>
          <p className="text-xs text-gray-400">
            {lang === "id" 
              ? "Kelola kunci API, URL Endpoint, dan simulasikan eksekusi hook domain register/renew/transfer." 
              : "Manage API credentials, base endpoint URLs, and trigger domain register/renew/transfer hooks."}
          </p>
        </div>
        
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-accent/10 border border-brand-accent/20 text-[10px] text-brand-accent font-mono font-bold uppercase">
          <Activity className="w-3.5 h-3.5" />
          <span>REST API Module (PHP 8.2 compatible)</span>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-12">
          <RefreshCw className="w-8 h-8 text-brand-accent animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Side: Form Inputs */}
          <form onSubmit={handleSaveSettings} className="lg:col-span-5 space-y-6">
            <div className="bg-white border border-blue-50 rounded-[2rem] p-6 shadow-sm space-y-5">
              <div className="flex items-center gap-2 pb-2 border-b border-blue-50/50">
                <Key className="w-4 h-4 text-brand-accent" />
                <span className="text-xs font-black tracking-wider uppercase text-brand-dark">
                  {lang === "id" ? "Konfigurasi Kredensial" : "Credential Settings"}
                </span>
              </div>

              {/* API Base URL input */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-500 block">
                  API Base URL:
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                    <Globe className="w-4 h-4 text-gray-400" />
                  </span>
                  <input
                    type="url"
                    required
                    value={baseUrl}
                    onChange={(e) => setBaseUrl(e.target.value)}
                    placeholder="https://api.fas.co.id/v1"
                    className="w-full pl-9 pr-4 py-2 rounded-xl border border-blue-100 focus:outline-none focus:ring-1 focus:ring-brand-accent text-xs font-semibold bg-brand-light/30"
                  />
                </div>
              </div>

              {/* API Key input */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-500 block">
                  API Reseller Key (rsl_live_...):
                </label>
                <input
                  type="password"
                  required
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="rsl_live_••••••••••••••••"
                  className="w-full px-4 py-2 rounded-xl border border-blue-100 focus:outline-none focus:ring-1 focus:ring-brand-accent text-xs font-mono bg-brand-light/30"
                />
              </div>

              {/* Handle Prefix input */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-500 block">
                  Contact Handle Prefix:
                </label>
                <input
                  type="text"
                  required
                  value={contactHandlePrefix}
                  onChange={(e) => setContactHandlePrefix(e.target.value.toLowerCase().replace(/[^a-z0-9]/g, ""))}
                  placeholder="fash"
                  className="w-full px-4 py-2 rounded-xl border border-blue-100 focus:outline-none focus:ring-1 focus:ring-brand-accent text-xs font-semibold bg-brand-light/30"
                />
                <span className="text-[10px] text-gray-400 block leading-tight">
                  {lang === "id" 
                    ? "*Membantu mensegmentasi handle kontak pelanggan antar server WHMCS." 
                    : "*Assists in segmenting client handles across multiple WHMCS installs."}
                </span>
              </div>

              {/* Feedback messages */}
              {successMsg && (
                <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs rounded-xl flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 shrink-0" />
                  <span>{successMsg}</span>
                </div>
              )}
              {errorMsg && (
                <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Save Settings Button */}
              <button
                type="submit"
                disabled={saving}
                className="w-full py-2.5 bg-brand-dark hover:bg-brand-accent hover:text-brand-dark text-white rounded-xl text-xs font-black transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 shadow-sm"
              >
                {saving ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>{lang === "id" ? "Menyimpan..." : "Saving..."}</span>
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    <span>{lang === "id" ? "Simpan Pengaturan" : "Save Configurations"}</span>
                  </>
                )}
              </button>
            </div>

            {/* Note Panel */}
            <div className="bg-brand-light/40 border border-blue-100 p-5 rounded-[1.8rem] space-y-2.5">
              <div className="flex items-center gap-1.5 text-brand-navy">
                <Info className="w-4.5 h-4.5 text-brand-accent shrink-0" />
                <span className="text-xs font-black uppercase tracking-wider">
                  {lang === "id" ? "Integrasi Otomatis" : "Automation Blueprint"}
                </span>
              </div>
              <p className="text-[10.5px] leading-relaxed text-gray-500 font-sans">
                {lang === "id"
                  ? "Kredensial di atas akan dilewatkan secara langsung ke file 'registrar.php' WHMCS sebagai array $params['Contact_Handle_Prefix'] untuk menghasilkan ID kontak deterministik berukuran aman (< 30 karakter)."
                  : "These configuration values dynamically populate $params inside your WHMCS module hook environment, mapping directly to API authorization and collision safeguards."}
              </p>
            </div>
          </form>

          {/* Right Side: Playground & Real Execution Logs */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Hook Trigger Simulator */}
            <div className="bg-white border border-blue-50 rounded-[2rem] p-6 shadow-sm space-y-5">
              <div className="flex items-center gap-2 pb-2 border-b border-blue-50/50">
                <Play className="w-4 h-4 text-brand-accent" />
                <span className="text-xs font-black tracking-wider uppercase text-brand-dark">
                  {lang === "id" ? "Playground Hook Simulator" : "Hook Playroom"}
                </span>
              </div>

              {/* Active Hook Tabs */}
              <div className="flex gap-1.5 p-1 bg-brand-light rounded-xl border border-blue-50/50">
                {(["register", "renew", "transfer"] as const).map((act) => (
                  <button
                    type="button"
                    key={act}
                    onClick={() => setActiveAction(act)}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-extrabold capitalize transition-all cursor-pointer ${
                      activeAction === act
                        ? "bg-brand-dark text-white shadow-sm"
                        : "text-gray-500 hover:text-brand-dark"
                    }`}
                  >
                    {act}
                  </button>
                ))}
              </div>

              {/* Inputs based on Hook selection */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-gray-500">Domain Name:</label>
                  <input
                    type="text"
                    value={domainName}
                    onChange={(e) => setDomainName(e.target.value.toLowerCase().trim())}
                    placeholder="domain-anda.id"
                    className="w-full px-3 py-1.5 rounded-xl border border-blue-100 text-xs font-mono font-bold bg-white focus:ring-1 focus:ring-brand-accent focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  {activeAction === "transfer" ? (
                    <>
                      <label className="text-[11px] font-bold text-gray-500">EPP/Auth Code:</label>
                      <input
                        type="text"
                        value={authCode}
                        onChange={(e) => setAuthCode(e.target.value)}
                        placeholder="EPP-fas-8899"
                        className="w-full px-3 py-1.5 rounded-xl border border-blue-100 text-xs font-mono font-bold bg-white focus:ring-1 focus:ring-brand-accent focus:outline-none"
                      />
                    </>
                  ) : (
                    <>
                      <label className="text-[11px] font-bold text-gray-500">Registration Period (Years):</label>
                      <select
                        value={regPeriod}
                        onChange={(e) => setRegPeriod(Number(e.target.value))}
                        className="w-full px-3 py-1.5 rounded-xl border border-blue-100 text-xs font-semibold bg-white focus:ring-1 focus:ring-brand-accent focus:outline-none"
                      >
                        {[1, 2, 3, 5, 8, 10].map((yr) => (
                          <option key={yr} value={yr}>
                            {yr} {yr === 1 ? "Year" : "Years"}
                          </option>
                        ))}
                      </select>
                    </>
                  )}
                </div>
              </div>

              {/* Contact Information (for Register / Transfer) */}
              {(activeAction === "register" || activeAction === "transfer") && (
                <div className="bg-brand-light/30 border border-blue-50/50 rounded-2xl p-4.5 space-y-3.5">
                  <span className="text-[10px] font-black uppercase text-brand-dark flex items-center gap-1">
                    <User className="w-3.5 h-3.5" />
                    <span>{lang === "id" ? "Kontak Registrant (Simulasi Klien)" : "Contact Registrant (Client Mock)"}</span>
                  </span>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-gray-400">First Name:</label>
                      <input
                        type="text"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        className="w-full px-2.5 py-1 rounded-lg border border-blue-100 text-xs font-semibold bg-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-gray-400">Last Name:</label>
                      <input
                        type="text"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        className="w-full px-2.5 py-1 rounded-lg border border-blue-100 text-xs font-semibold bg-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-gray-400">Email Address:</label>
                      <input
                        type="email"
                        value={emailAddress}
                        onChange={(e) => setEmailAddress(e.target.value)}
                        className="w-full px-2.5 py-1 rounded-lg border border-blue-100 text-xs font-semibold bg-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-gray-400">WHMCS User ID (Backup Salt):</label>
                      <input
                        type="text"
                        value={userId}
                        onChange={(e) => setUserId(e.target.value)}
                        className="w-full px-2.5 py-1 rounded-lg border border-blue-100 text-xs font-mono font-bold bg-white"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Run Execution Hook Button */}
              <button
                type="button"
                onClick={handleExecuteHook}
                disabled={executing || !apiKey}
                className="w-full py-3 bg-brand-accent hover:bg-brand-dark text-brand-dark hover:text-white rounded-2xl text-xs font-black transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
              >
                {executing ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>{lang === "id" ? "Sedang Mengeksekusi API..." : "Executing Hook API..."}</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-current" />
                    <span>
                      {!apiKey 
                        ? (lang === "id" ? "Harap Isi API Reseller Key Terlebih Dahulu" : "Enter API Key First to Unlock Simulator") 
                        : (lang === "id" ? `Jalankan fashosting_${activeAction === "register" ? "RegisterDomain" : activeAction === "renew" ? "RenewDomain" : "TransferDomain"}` : `Trigger fashosting_${activeAction === "register" ? "RegisterDomain" : activeAction === "renew" ? "RenewDomain" : "TransferDomain"}`)}
                    </span>
                  </>
                )}
              </button>
            </div>

            {/* Log Stream Terminal */}
            <div className="bg-[#121212] border border-white/5 rounded-[2.5rem] p-6 text-gray-300 font-mono text-[11px] space-y-4 shadow-xl">
              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse"></span>
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                </div>
                <span className="text-[9px] text-gray-500 font-bold uppercase tracking-wider flex items-center gap-1">
                  <Terminal className="w-3.5 h-3.5" />
                  <span>{lang === "id" ? "WHMCS Log Monitor (Terkonfigurasi)" : "WHMCS Active Hook Log Output"}</span>
                </span>
              </div>

              {logs.length === 0 ? (
                <div className="text-gray-500 py-6 text-center italic">
                  {lang === "id" ? "— Belum ada aktivitas hook. Jalankan salah satu simulasi di atas —" : "— No module activity. Run a simulation hook above —"}
                </div>
              ) : (
                <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                  {logs.map((log, index) => (
                    <div key={index} className="border-b border-white/5 pb-3 last:border-b-0 space-y-1.5 leading-relaxed">
                      <div className="flex items-center justify-between">
                        <span className={`font-black uppercase tracking-wider text-[10px] px-2 py-0.5 rounded-md ${log.status === "Success" ? "bg-emerald-500/15 text-emerald-400" : "bg-rose-500/15 text-rose-400"}`}>
                          {log.action} : {log.status}
                        </span>
                        <span className="text-[9px] text-gray-600">{new Date(log.timestamp).toLocaleTimeString()}</span>
                      </div>
                      
                      <div className="text-[10px] text-brand-accent">Domain: <strong className="text-white">{log.domain}</strong></div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                        <div className="bg-white/5 p-2 rounded-lg max-h-[110px] overflow-y-auto">
                          <span className="text-[8px] uppercase tracking-wider text-gray-500 block mb-1">Request Payload:</span>
                          <pre className="text-[9px] text-gray-400 leading-tight whitespace-pre-wrap">{log.request}</pre>
                        </div>
                        <div className="bg-white/5 p-2 rounded-lg max-h-[110px] overflow-y-auto">
                          <span className="text-[8px] uppercase tracking-wider text-gray-500 block mb-1">Response Data:</span>
                          <pre className="text-[9px] text-emerald-400 leading-tight whitespace-pre-wrap">{log.response}</pre>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>

        </div>
      )}
    </div>
  );
}
