import React, { useState, useEffect } from "react";
import { 
  Save, 
  CheckCircle, 
  AlertCircle, 
  CreditCard, 
  Shield, 
  Landmark, 
  Phone, 
  Wallet, 
  QrCode, 
  Power, 
  RefreshCw, 
  HelpCircle,
  Smartphone,
  Info,
  Building,
  Mail,
  MapPin,
  Lock,
  Key
} from "lucide-react";

interface GatewaySettingsProps {
  lang: "id" | "en";
}

export default function GatewaySettings({ lang }: GatewaySettingsProps) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Active Settings Sub-Tab
  const [activeSubTab, setActiveSubTab] = useState<"company" | "payment" | "whatsapp" | "registrar">("company");

  // State values for Settings
  const [logoText, setLogoText] = useState("PT Fas Technology Solutions");
  const [contactEmail, setContactEmail] = useState("info@fastechnologies.co.id");
  const [contactPhone, setContactPhone] = useState("+62 811-1234-5678");
  const [officeAddress, setOfficeAddress] = useState("Menara Fas, Lt. 18, Jl. HR Rasuna Said, Jakarta Selatan, Indonesia");
  const [socialTwitter, setSocialTwitter] = useState("fastechnologies");
  const [socialLinkedin, setSocialLinkedin] = useState("fas-technologies");
  const [metaTitle, setMetaTitle] = useState("PT Fas Technology Solutions - Trusted GovTech & Software Engineering Solutions");
  const [metaDescription, setMetaDescription] = useState("");

  // WHMCS Registrar Settings State
  const [registrarBaseUrl, setRegistrarBaseUrl] = useState("https://api.fas.co.id/v1");
  const [registrarApiKey, setRegistrarApiKey] = useState("");
  const [registrarHandlePrefix, setRegistrarHandlePrefix] = useState("fash");

  // Payment Gateways
  const [duitkuEnabled, setDuitkuEnabled] = useState(false);
  const [duitkuMerchantCode, setDuitkuMerchantCode] = useState("");
  const [duitkuApiKey, setDuitkuApiKey] = useState("");

  const [midtransEnabled, setMidtransEnabled] = useState(false);
  const [midtransClientKey, setMidtransClientKey] = useState("");
  const [midtransServerKey, setMidtransServerKey] = useState("");
  const [midtransIsProduction, setMidtransIsProduction] = useState(false);

  const [bankTransferEnabled, setBankTransferEnabled] = useState(true);
  const [bankTransferName, setBankTransferName] = useState("Bank Mandiri");
  const [bankTransferAccount, setBankTransferAccount] = useState("123-00-1122334-5");
  const [bankTransferHolder, setBankTransferHolder] = useState("PT Fas Technology Solutions");

  const [danaEnabled, setDanaEnabled] = useState(true);
  const [danaPhone, setDanaPhone] = useState("+62 812-3456-7890");

  const [ovoEnabled, setOvoEnabled] = useState(true);
  const [ovoPhone, setOvoPhone] = useState("+62 812-3456-7890");

  // WhatsApp Gateway
  const [whatsappEnabled, setWhatsappEnabled] = useState(false);
  const [whatsappPhone, setWhatsappPhone] = useState("");
  const [whatsappStatus, setWhatsappStatus] = useState("disconnected"); // "disconnected" | "connecting" | "qr_ready" | "authenticated"
  const [whatsappQr, setWhatsappQr] = useState("");
  const [pollingInterval, setPollingInterval] = useState<any>(null);

  // Fetch settings from API
  const fetchSettings = async () => {
    try {
      const res = await fetch("/api/settings");
      if (res.ok) {
        const data = await res.json();
        if (data) {
          setLogoText(data.logo_text || "PT Fas Technology Solutions");
          setContactEmail(data.contact_email || "info@fastechnologies.co.id");
          setContactPhone(data.contact_phone || "+62 811-1234-5678");
          setOfficeAddress(data.office_address || "");
          setSocialTwitter(data.social_twitter || "");
          setSocialLinkedin(data.social_linkedin || "");
          setMetaTitle(data.meta_title || "");
          setMetaDescription(data.meta_description || "");

          // Payment Gateway States
          setDuitkuEnabled(!!data.duitku_enabled);
          setDuitkuMerchantCode(data.duitku_merchant_code || "");
          setDuitkuApiKey(data.duitku_api_key || "");

          setMidtransEnabled(!!data.midtrans_enabled);
          setMidtransClientKey(data.midtrans_client_key || "");
          setMidtransServerKey(data.midtrans_server_key || "");
          setMidtransIsProduction(!!data.midtrans_is_production);

          setBankTransferEnabled(data.bank_transfer_enabled !== false);
          setBankTransferName(data.bank_transfer_name || "Bank Mandiri");
          setBankTransferAccount(data.bank_transfer_account || "123-00-1122334-5");
          setBankTransferHolder(data.bank_transfer_holder || "PT Fas Technology Solutions");

          setDanaEnabled(data.dana_enabled !== false);
          setDanaPhone(data.dana_phone || "+62 812-3456-7890");

          setOvoEnabled(data.ovo_enabled !== false);
          setOvoPhone(data.ovo_phone || "+62 812-3456-7890");

          // WhatsApp Gateway States
          setWhatsappEnabled(!!data.whatsapp_enabled);
          setWhatsappPhone(data.whatsapp_phone || "");
          setWhatsappStatus(data.whatsapp_status || "disconnected");
          setWhatsappQr(data.whatsapp_qr || "");

          // WHMCS Registrar States
          setRegistrarBaseUrl(data.registrar_base_url || "https://api.fas.co.id/v1");
          setRegistrarApiKey(data.registrar_api_key || "");
          setRegistrarHandlePrefix(data.registrar_handle_prefix || "fash");
        }
      }
    } catch (err) {
      console.error("Failed to load global settings:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  // Poll for WhatsApp status updates while connecting/qr_ready
  useEffect(() => {
    let interval: any = null;
    if (whatsappStatus === "connecting" || whatsappStatus === "qr_ready") {
      interval = setInterval(async () => {
        try {
          const res = await fetch("/api/settings");
          if (res.ok) {
            const data = await res.json();
            setWhatsappStatus(data.whatsapp_status || "disconnected");
            setWhatsappQr(data.whatsapp_qr || "");
          }
        } catch (e) {
          console.error(e);
        }
      }, 1500);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [whatsappStatus]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg(null);
    setErrorMsg(null);

    const payload = {
      logo_text: logoText,
      contact_email: contactEmail,
      contact_phone: contactPhone,
      office_address: officeAddress,
      social_twitter: socialTwitter,
      social_linkedin: socialLinkedin,
      meta_title: metaTitle,
      meta_description: metaDescription,

      // Payment Gateway
      duitku_enabled: duitkuEnabled,
      duitku_merchant_code: duitkuMerchantCode,
      duitku_api_key: duitkuApiKey,

      midtrans_enabled: midtransEnabled,
      midtrans_client_key: midtransClientKey,
      midtrans_server_key: midtransServerKey,
      midtrans_is_production: midtransIsProduction,

      bank_transfer_enabled: bankTransferEnabled,
      bank_transfer_name: bankTransferName,
      bank_transfer_account: bankTransferAccount,
      bank_transfer_holder: bankTransferHolder,

      dana_enabled: danaEnabled,
      dana_phone: danaPhone,

      ovo_enabled: ovoEnabled,
      ovo_phone: ovoPhone,

      // WhatsApp Gateway
      whatsapp_enabled: whatsappEnabled,
      whatsapp_phone: whatsappPhone,
      whatsapp_status: whatsappStatus,

      // WHMCS Registrar Settings
      registrar_base_url: registrarBaseUrl,
      registrar_api_key: registrarApiKey,
      registrar_handle_prefix: registrarHandlePrefix
    };

    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        setSuccessMsg(lang === "id" ? "Pengaturan berhasil diperbarui!" : "Configurations updated successfully!");
        window.dispatchEvent(new Event("db-updated"));
        setTimeout(() => setSuccessMsg(null), 3500);
      } else {
        setErrorMsg("Failed to save settings via API.");
      }
    } catch (err) {
      setErrorMsg("Network error occurred while saving.");
    } finally {
      setSaving(false);
    }
  };

  // WhatsApp simulation handlers
  const handleWhatsappConnect = async () => {
    try {
      setWhatsappStatus("connecting");
      const res = await fetch("/api/whatsapp/simulate-connect", { method: "POST" });
      if (res.ok) {
        const data = await res.json();
        setWhatsappStatus(data.status);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleWhatsappScanSimulation = async () => {
    try {
      const res = await fetch("/api/whatsapp/simulate-scan", { method: "POST" });
      if (res.ok) {
        const data = await res.json();
        setWhatsappStatus(data.status);
        setWhatsappQr("");
        alert(lang === "id" ? "Simulasi scan berhasil! WhatsApp Web terhubung." : "Simulation scan completed! WhatsApp Web authenticated.");
        window.dispatchEvent(new Event("db-updated"));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleWhatsappDisconnect = async () => {
    try {
      const res = await fetch("/api/whatsapp/simulate-disconnect", { method: "POST" });
      if (res.ok) {
        const data = await res.json();
        setWhatsappStatus(data.status);
        setWhatsappQr("");
        window.dispatchEvent(new Event("db-updated"));
      }
    } catch (e) {
      console.error(e);
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-gray-400">
        <RefreshCw className="w-8 h-8 rounded-full text-brand-accent animate-spin mx-auto mb-3" />
        <span>Loading global configurations...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6" id="settings-management-panel">
      
      {/* Settings Tab Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-blue-50 pb-4 gap-4">
        <div>
          <h3 className="font-display font-black text-xl text-brand-dark tracking-tight">
            {lang === "id" ? "Pengaturan Sistem & Integrasi" : "System Integrations & Settings"}
          </h3>
          <p className="text-xs text-gray-400 mt-0.5">
            {lang === "id" 
              ? "Kelola identitas korporat, gateway pembayaran otomatis, dan integrasi WhatsApp Web API (whatsapp-web.js)." 
              : "Configure legal profile data, automatic payment channels, and whatsapp-web.js API gateway."}
          </p>
        </div>

        {/* Sub Navigation Tabs */}
        <div className="flex items-center gap-1.5 bg-brand-light p-1 rounded-xl self-start">
          <button
            type="button"
            onClick={() => setActiveSubTab("company")}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeSubTab === "company" 
                ? "bg-white text-brand-dark shadow-sm border border-blue-50" 
                : "text-gray-500 hover:text-brand-dark"
            }`}
          >
            {lang === "id" ? "Profil Perusahaan" : "Company Profile"}
          </button>
          <button
            type="button"
            onClick={() => setActiveSubTab("payment")}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeSubTab === "payment" 
                ? "bg-white text-brand-dark shadow-sm border border-blue-50" 
                : "text-gray-500 hover:text-brand-dark"
            }`}
          >
            {lang === "id" ? "Payment Gateways" : "Payment Gateways"}
          </button>
          <button
            type="button"
            onClick={() => setActiveSubTab("whatsapp")}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeSubTab === "whatsapp" 
                ? "bg-white text-brand-dark shadow-sm border border-blue-50" 
                : "text-gray-500 hover:text-brand-dark"
            }`}
          >
            {lang === "id" ? "WhatsApp Gateway" : "WhatsApp Gateway"}
          </button>
          <button
            type="button"
            onClick={() => setActiveSubTab("registrar")}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeSubTab === "registrar" 
                ? "bg-white text-brand-dark shadow-sm border border-blue-50" 
                : "text-gray-500 hover:text-brand-dark"
            }`}
          >
            {lang === "id" ? "WHMCS Registrar" : "WHMCS Registrar"}
          </button>
        </div>
      </div>

      {/* Success/Error Alerts */}
      {successMsg && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm px-4 py-3 rounded-2xl flex items-center gap-2.5 shadow-sm">
          <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
          <span className="font-semibold">{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="bg-rose-50 border border-rose-200 text-rose-800 text-xs sm:text-sm px-4 py-3 rounded-2xl flex items-center gap-2.5 shadow-sm">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
          <span className="font-semibold">{errorMsg}</span>
        </div>
      )}

      {/* Settings Form */}
      <form onSubmit={handleSave} className="space-y-6 text-xs sm:text-sm">
        
        {/* SUB-TAB: COMPANY PROFILE */}
        {activeSubTab === "company" && (
          <div className="space-y-5 animate-fadeIn">
            <div className="bg-white border border-blue-100 rounded-3xl p-6 space-y-5 shadow-sm">
              <div className="flex items-center gap-2 border-b border-blue-50 pb-3">
                <Building className="w-5 h-5 text-brand-accent" />
                <h4 className="font-display font-extrabold text-sm sm:text-base text-brand-dark">
                  {lang === "id" ? "Informasi Umum & Kontak Perusahaan" : "General Company Profile & Contact Info"}
                </h4>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="font-bold text-gray-500">Corporate Name / Brand</label>
                  <input
                    type="text"
                    required
                    value={logoText}
                    onChange={(e) => setLogoText(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-blue-100 focus:outline-none focus:border-brand-accent bg-white"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="font-bold text-gray-500">Contact Email Address</label>
                  <input
                    type="email"
                    required
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-blue-100 focus:outline-none focus:border-brand-accent bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="font-bold text-gray-500">Hotline Number</label>
                  <input
                    type="text"
                    required
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-blue-100 focus:outline-none focus:border-brand-accent bg-white"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="font-bold text-gray-500">HQ Office Physical Address</label>
                  <input
                    type="text"
                    required
                    value={officeAddress}
                    onChange={(e) => setOfficeAddress(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-blue-100 focus:outline-none focus:border-brand-accent bg-white"
                  />
                </div>
              </div>
            </div>

            <div className="bg-white border border-blue-100 rounded-3xl p-6 space-y-5 shadow-sm">
              <div className="flex items-center gap-2 border-b border-blue-50 pb-3">
                <Lock className="w-5 h-5 text-brand-accent" />
                <h4 className="font-display font-extrabold text-sm sm:text-base text-brand-dark">
                  {lang === "id" ? "Pengaturan SEO & Sosial Media" : "SEO Meta tags & Social Handles"}
                </h4>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="font-bold text-gray-500">Twitter Username (without @)</label>
                  <input
                    type="text"
                    value={socialTwitter}
                    onChange={(e) => setSocialTwitter(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-blue-100 focus:outline-none focus:border-brand-accent bg-white"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="font-bold text-gray-500">LinkedIn Company Slug</label>
                  <input
                    type="text"
                    value={socialLinkedin}
                    onChange={(e) => setSocialLinkedin(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-blue-100 focus:outline-none focus:border-brand-accent bg-white"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="font-bold text-gray-500">Homepage HTML Title (SEO)</label>
                <input
                  type="text"
                  required
                  value={metaTitle}
                  onChange={(e) => setMetaTitle(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-blue-100 focus:outline-none focus:border-brand-accent bg-white"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-bold text-gray-500">Meta Description tag</label>
                <textarea
                  rows={2}
                  value={metaDescription}
                  onChange={(e) => setMetaDescription(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-blue-100 focus:outline-none focus:border-brand-accent bg-white"
                />
              </div>
            </div>
          </div>
        )}

        {/* SUB-TAB: PAYMENT GATEWAYS */}
        {activeSubTab === "payment" && (
          <div className="space-y-6 animate-fadeIn">
            
            {/* DUITKU SECTION */}
            <div className="bg-white border border-blue-100 rounded-3xl p-6 space-y-5 shadow-sm">
              <div className="flex items-center justify-between border-b border-blue-50 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-orange-50 flex items-center justify-center border border-orange-100">
                    <CreditCard className="w-4 h-4 text-orange-600" />
                  </div>
                  <div>
                    <h4 className="font-display font-extrabold text-sm sm:text-base text-brand-dark">Duitku Gateway</h4>
                    <p className="text-[10px] text-gray-400">Indonesian Local Payment Channel (VA, QRIS, Retail Stores)</p>
                  </div>
                </div>

                {/* Toggle switch */}
                <label className="relative inline-flex items-center cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={duitkuEnabled}
                    onChange={(e) => setDuitkuEnabled(e.target.checked)}
                    className="sr-only peer" 
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-500"></div>
                </label>
              </div>

              {duitkuEnabled && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-slideDown">
                  <div className="space-y-1.5">
                    <label className="font-bold text-gray-500">Duitku Merchant Code</label>
                    <input
                      type="text"
                      placeholder="e.g. D12345"
                      value={duitkuMerchantCode}
                      onChange={(e) => setDuitkuMerchantCode(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-blue-100 focus:outline-none focus:border-orange-500 bg-white"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="font-bold text-gray-500">Duitku API Passport Key</label>
                    <input
                      type="password"
                      placeholder="Enter API Key"
                      value={duitkuApiKey}
                      onChange={(e) => setDuitkuApiKey(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-blue-100 focus:outline-none focus:border-orange-500 bg-white"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* MIDTRANS SECTION */}
            <div className="bg-white border border-blue-100 rounded-3xl p-6 space-y-5 shadow-sm">
              <div className="flex items-center justify-between border-b border-blue-50 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-blue-50 flex items-center justify-center border border-blue-100">
                    <Shield className="w-4 h-4 text-blue-600" />
                  </div>
                  <div>
                    <h4 className="font-display font-extrabold text-sm sm:text-base text-brand-dark">Midtrans Payment Gateway</h4>
                    <p className="text-[10px] text-gray-400">Southeast Asia Unified Payment Gateway (Gojek, CC, ShopeePay)</p>
                  </div>
                </div>

                {/* Toggle switch */}
                <label className="relative inline-flex items-center cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={midtransEnabled}
                    onChange={(e) => setMidtransEnabled(e.target.checked)}
                    className="sr-only peer" 
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>

              {midtransEnabled && (
                <div className="space-y-4 animate-slideDown">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="font-bold text-gray-500">Client Key</label>
                      <input
                        type="text"
                        placeholder="SB-Mid-client-..."
                        value={midtransClientKey}
                        onChange={(e) => setMidtransClientKey(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-blue-100 focus:outline-none focus:border-blue-600 bg-white"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="font-bold text-gray-500">Server Key (Secret)</label>
                      <input
                        type="password"
                        placeholder="Mid-server-..."
                        value={midtransServerKey}
                        onChange={(e) => setMidtransServerKey(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-blue-100 focus:outline-none focus:border-blue-600 bg-white"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="midtrans-mode"
                      checked={midtransIsProduction}
                      onChange={(e) => setMidtransIsProduction(e.target.checked)}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 h-4 w-4"
                    />
                    <label htmlFor="midtrans-mode" className="font-bold text-gray-600 text-xs cursor-pointer">
                      {lang === "id" ? "Gunakan Mode Produksi (Production Live)" : "Use Live Production Mode"}
                    </label>
                  </div>
                </div>
              )}
            </div>

            {/* MANUAL REKENING BANK */}
            <div className="bg-white border border-blue-100 rounded-3xl p-6 space-y-5 shadow-sm">
              <div className="flex items-center justify-between border-b border-blue-50 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-purple-50 flex items-center justify-center border border-purple-100">
                    <Landmark className="w-4 h-4 text-purple-600" />
                  </div>
                  <div>
                    <h4 className="font-display font-extrabold text-sm sm:text-base text-brand-dark">
                      {lang === "id" ? "Transfer Rekening Bank Manual" : "Manual Bank Wire Transfer"}
                    </h4>
                    <p className="text-[10px] text-gray-400">Direct manual verification with official billing receipt upload</p>
                  </div>
                </div>

                <label className="relative inline-flex items-center cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={bankTransferEnabled}
                    onChange={(e) => setBankTransferEnabled(e.target.checked)}
                    className="sr-only peer" 
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                </label>
              </div>

              {bankTransferEnabled && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 animate-slideDown">
                  <div className="space-y-1.5">
                    <label className="font-bold text-gray-500">Bank Provider Name</label>
                    <input
                      type="text"
                      required
                      value={bankTransferName}
                      onChange={(e) => setBankTransferName(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-blue-100 focus:outline-none focus:border-purple-600 bg-white"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="font-bold text-gray-500">Account Number</label>
                    <input
                      type="text"
                      required
                      value={bankTransferAccount}
                      onChange={(e) => setBankTransferAccount(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-blue-100 focus:outline-none focus:border-purple-600 bg-white font-mono"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="font-bold text-gray-500">Account Holder Name (Beneficiary)</label>
                    <input
                      type="text"
                      required
                      value={bankTransferHolder}
                      onChange={(e) => setBankTransferHolder(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-blue-100 focus:outline-none focus:border-purple-600 bg-white"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* DANA WALLET */}
            <div className="bg-white border border-blue-100 rounded-3xl p-6 space-y-5 shadow-sm">
              <div className="flex items-center justify-between border-b border-blue-50 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-sky-50 flex items-center justify-center border border-sky-100">
                    <Wallet className="w-4 h-4 text-sky-600" />
                  </div>
                  <div>
                    <h4 className="font-display font-extrabold text-sm sm:text-base text-brand-dark">DANA Digital Wallet</h4>
                    <p className="text-[10px] text-gray-400">Local Indonesian DANA Pay QR and Merchant Phone</p>
                  </div>
                </div>

                <label className="relative inline-flex items-center cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={danaEnabled}
                    onChange={(e) => setDanaEnabled(e.target.checked)}
                    className="sr-only peer" 
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-sky-500"></div>
                </label>
              </div>

              {danaEnabled && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 animate-slideDown">
                  <div className="space-y-1.5">
                    <label className="font-bold text-gray-500">Registered DANA Phone/Account</label>
                    <input
                      type="text"
                      required
                      value={danaPhone}
                      onChange={(e) => setDanaPhone(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-blue-100 focus:outline-none focus:border-sky-500 bg-white font-mono"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* OVO WALLET */}
            <div className="bg-white border border-blue-100 rounded-3xl p-6 space-y-5 shadow-sm">
              <div className="flex items-center justify-between border-b border-blue-50 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-indigo-50 flex items-center justify-center border border-indigo-100">
                    <Smartphone className="w-4 h-4 text-indigo-600" />
                  </div>
                  <div>
                    <h4 className="font-display font-extrabold text-sm sm:text-base text-brand-dark">OVO Digital Wallet</h4>
                    <p className="text-[10px] text-gray-400">Local Indonesian OVO Cash account transfer</p>
                  </div>
                </div>

                <label className="relative inline-flex items-center cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={ovoEnabled}
                    onChange={(e) => setOvoEnabled(e.target.checked)}
                    className="sr-only peer" 
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"> peer-checked:bg-indigo-600</div>
                </label>
              </div>

              {ovoEnabled && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 animate-slideDown">
                  <div className="space-y-1.5">
                    <label className="font-bold text-gray-500">Registered OVO Phone/Account</label>
                    <input
                      type="text"
                      required
                      value={ovoPhone}
                      onChange={(e) => setOvoPhone(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-blue-100 focus:outline-none focus:border-indigo-500 bg-white font-mono"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* SUB-TAB: WHATSAPP GATEWAY */}
        {activeSubTab === "whatsapp" && (
          <div className="space-y-6 animate-fadeIn">
            <div className="bg-white border border-blue-100 rounded-3xl p-6 space-y-5 shadow-sm">
              <div className="flex items-center justify-between border-b border-blue-50 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-emerald-50 flex items-center justify-center border border-emerald-100">
                    <Phone className="w-4 h-4 text-emerald-600" />
                  </div>
                  <div>
                    <h4 className="font-display font-extrabold text-sm sm:text-base text-brand-dark">
                      WhatsApp Gateway (whatsapp-web.js)
                    </h4>
                    <p className="text-[10px] text-gray-400">Automate customer alerts, purchase invoice keys, & support alerts via node microservice</p>
                  </div>
                </div>

                <label className="relative inline-flex items-center cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={whatsappEnabled}
                    onChange={(e) => setWhatsappEnabled(e.target.checked)}
                    className="sr-only peer" 
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
                </label>
              </div>

              {whatsappEnabled && (
                <div className="space-y-5 animate-slideDown">
                  
                  {/* Whatsapp number configuration */}
                  <div className="space-y-1.5 max-w-md">
                    <label className="font-bold text-gray-500">Sender WhatsApp Number</label>
                    <input
                      type="text"
                      required
                      placeholder="+62 812-3456-7890"
                      value={whatsappPhone}
                      onChange={(e) => setWhatsappPhone(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-blue-100 focus:outline-none focus:border-emerald-500 bg-white font-mono"
                    />
                    <p className="text-[11px] text-gray-400 font-sans">Enter phone number with country prefix (e.g. +62 for Indonesia).</p>
                  </div>

                  {/* Connection Console Panel */}
                  <div className="border border-blue-100/80 bg-brand-light/20 p-5 rounded-2xl space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-brand-dark">Connection Status:</span>
                        {whatsappStatus === "disconnected" && (
                          <span className="px-2.5 py-0.5 rounded-full bg-gray-100 border border-gray-200 text-gray-600 text-[10px] font-mono uppercase font-bold">
                            ● Offline
                          </span>
                        )}
                        {whatsappStatus === "connecting" && (
                          <span className="px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-600 text-[10px] font-mono uppercase font-bold animate-pulse flex items-center gap-1">
                            <RefreshCw className="w-3 h-3 animate-spin" />
                            <span>Initializing Session...</span>
                          </span>
                        )}
                        {whatsappStatus === "qr_ready" && (
                          <span className="px-2.5 py-0.5 rounded-full bg-blue-50 border border-blue-200 text-blue-600 text-[10px] font-mono uppercase font-bold">
                            ● QR Code Generated
                          </span>
                        )}
                        {whatsappStatus === "authenticated" && (
                          <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 text-[10px] font-mono uppercase font-bold flex items-center gap-1">
                            <CheckCircle className="w-3 h-3" />
                            <span>● Connected (Live)</span>
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        {whatsappStatus === "disconnected" && (
                          <button
                            type="button"
                            onClick={handleWhatsappConnect}
                            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
                          >
                            <Power className="w-3.5 h-3.5" />
                            <span>Start Session</span>
                          </button>
                        )}

                        {whatsappStatus !== "disconnected" && (
                          <button
                            type="button"
                            onClick={handleWhatsappDisconnect}
                            className="px-4 py-2 bg-rose-50 hover:bg-rose-500 text-rose-600 hover:text-white border border-rose-200 hover:border-transparent rounded-xl text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer"
                          >
                            <Power className="w-3.5 h-3.5" />
                            <span>Stop Session</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {/* QR Code Container */}
                    {whatsappStatus === "connecting" && (
                      <div className="py-12 bg-white rounded-xl border border-blue-50 text-center text-gray-400 space-y-2">
                        <RefreshCw className="w-8 h-8 text-amber-500 animate-spin mx-auto" />
                        <p className="font-bold text-xs">Instantiating whatsapp-web.js client inside headless Chromium...</p>
                        <p className="text-[10px] text-gray-400">Please wait while node processes authentication handshake.</p>
                      </div>
                    )}

                    {whatsappStatus === "qr_ready" && whatsappQr && (
                      <div className="bg-white p-6 rounded-xl border border-blue-50 text-center space-y-4 animate-fadeIn max-w-sm mx-auto shadow-sm">
                        <p className="text-xs font-bold text-gray-500">Scan this QR code using your WhatsApp Linked Devices:</p>
                        <div className="w-48 h-48 bg-gray-50 border border-blue-100 rounded-lg mx-auto flex items-center justify-center relative overflow-hidden">
                          <img 
                            src={whatsappQr} 
                            alt="WhatsApp Web.js QR Code" 
                            className="w-full h-full object-contain"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                        <div className="bg-emerald-50/50 p-3 rounded-xl border border-emerald-100 space-y-2">
                          <p className="text-[11px] text-emerald-800 leading-normal">
                            To simulate a real device scanning the QR code, click the button below to authorize the Session instantly.
                          </p>
                          <button
                            type="button"
                            onClick={handleWhatsappScanSimulation}
                            className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[10px] font-black tracking-wider uppercase transition-all cursor-pointer shadow"
                          >
                            Simulate Scan & Authorize
                          </button>
                        </div>
                      </div>
                    )}

                    {whatsappStatus === "authenticated" && (
                      <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-100 flex items-start gap-3 animate-fadeIn text-emerald-800">
                        <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-bold">Session authenticated successfully!</p>
                          <p className="text-xs text-emerald-700 leading-normal mt-1">
                            Your server's whatsapp-web.js microservice holds an active token at <span className="font-mono bg-emerald-100 px-1 rounded">session_auth_info</span>. 
                            System will automatically broadcast transactional bill notifications, license key invoices, and priority support updates.
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Explanation Guidelines */}
                  <div className="bg-brand-light/30 border border-blue-100 rounded-2xl p-4 flex items-start gap-3 text-xs text-brand-navy leading-normal">
                    <Info className="w-5 h-5 text-brand-accent shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <p className="font-extrabold text-brand-dark">How web-whatsapp.js integration works under PT Fas Technology Solutions:</p>
                      <p className="text-gray-500">
                        The backend utilizes the popular <strong className="font-semibold">whatsapp-web.js</strong> library which acts as a lightweight injection layer inside a headless Google Chrome/Puppeteer session. 
                        It allows secure automation without paying for official expensive Business API accounts. All messages are encrypted directly.
                      </p>
                    </div>
                  </div>

                </div>
              )}
            </div>
          </div>
        )}

        {/* SUB-TAB: WHMCS REGISTRAR */}
        {activeSubTab === "registrar" && (
          <div className="space-y-5 animate-fadeIn">
            <div className="bg-white border border-blue-100 rounded-3xl p-6 space-y-5 shadow-sm">
              <div className="flex items-center gap-2 border-b border-blue-50 pb-3">
                <Shield className="w-5 h-5 text-brand-accent" />
                <h4 className="font-display font-extrabold text-sm sm:text-base text-brand-dark">
                  {lang === "id" ? "Konfigurasi Modul Registrar WHMCS" : "WHMCS Registrar Module API Configuration"}
                </h4>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="font-bold text-gray-500">API Base URL</label>
                  <input
                    type="url"
                    required
                    placeholder="https://api.fas.co.id/v1"
                    value={registrarBaseUrl}
                    onChange={(e) => setRegistrarBaseUrl(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-blue-100 focus:outline-none focus:border-brand-accent bg-white"
                  />
                  <p className="text-[11px] text-gray-400">URL dasar API backend reseller (biasanya berakhiran /v1)</p>
                </div>

                <div className="space-y-1.5">
                  <label className="font-bold text-gray-500">Contact Handle Prefix</label>
                  <input
                    type="text"
                    required
                    placeholder="fash"
                    value={registrarHandlePrefix}
                    onChange={(e) => setRegistrarHandlePrefix(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-blue-100 focus:outline-none focus:border-brand-accent bg-white"
                  />
                  <p className="text-[11px] text-gray-400">Prefix unik per instalasi WHMCS untuk mencegah tabrakan ID handle</p>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="font-bold text-gray-500">API Access Token (rsl_live_...)</label>
                <div className="relative">
                  <input
                    type="password"
                    required
                    placeholder="rsl_live_..."
                    value={registrarApiKey}
                    onChange={(e) => setRegistrarApiKey(e.target.value)}
                    className="w-full px-4 py-2.5 pr-10 rounded-xl border border-blue-100 focus:outline-none focus:border-brand-accent bg-white font-mono"
                  />
                  <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none">
                    <Key className="w-4 h-4 text-gray-400" />
                  </div>
                </div>
                <p className="text-[11px] text-gray-400">Token API rahasia yang diperoleh dari portal reseller registrar Anda</p>
              </div>
            </div>

            {/* Instruction Card */}
            <div className="bg-brand-light/30 border border-blue-100 rounded-3xl p-6 flex gap-4 text-xs leading-relaxed text-brand-navy">
              <Info className="w-6 h-6 text-brand-accent shrink-0 mt-0.5" />
              <div className="space-y-2">
                <h5 className="font-extrabold text-brand-dark text-sm">Petunjuk Penyiapan Klien / Client Integration</h5>
                <p className="text-gray-500">
                  Untuk mendeploy konfigurasi ini ke server WHMCS Anda, pastikan Anda mengisi nilai-nilai ini di tab <strong>Setup &gt; Products/Services &gt; Domain Registrars &gt; FasHosting</strong>.
                </p>
                <ul className="list-disc pl-5 text-gray-500 space-y-1">
                  <li><strong>API Base URL</strong> dikirimkan via parameter request di WHMCS.</li>
                  <li><strong>Contact Handle Prefix</strong> melayani pembuatan ID kontak (handle_id) deterministik seperti <code>prefix_nama_hash</code>.</li>
                  <li>Sistem akan melakukan <strong>Quote Check</strong> secara otomatis sebelum meluncurkan pendaftaran atau perpanjangan domain untuk mencocokkan harga.</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Global Action Footer */}
        <div className="bg-brand-light/40 border border-blue-100 rounded-3xl p-5 flex items-center justify-between gap-4">
          <span className="text-xs text-gray-400">
            {lang === "id" 
              ? "* Semua perubahan akan langsung mengubah cara kerja sistem e-commerce secara real-time." 
              : "* Modifying gateway configuration instantly mutates live checkout behavior."}
          </span>

          <button
            type="submit"
            disabled={saving}
            className="px-6 py-3 rounded-xl bg-brand-dark hover:bg-brand-accent text-white hover:text-brand-dark font-extrabold text-xs transition-all duration-300 shadow-md flex items-center gap-2 cursor-pointer"
          >
            {saving ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>{lang === "id" ? "Simpan Perubahan" : "Save Changes"}</span>
              </>
            )}
          </button>
        </div>

      </form>
    </div>
  );
}
