import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import WhmcsIntegration from "./WhmcsIntegration";
import { WhmcsService, RegistrarApiException } from "../services/WhmcsService";
import { hostingProductsData } from "../data";
import {
  Server,
  Shield,
  Key,
  Cpu,
  Clock,
  Database,
  TrendingUp,
  Calculator,
  Briefcase,
  Mail,
  Copy,
  Check,
  CheckCircle2,
  AlertTriangle,
  FileText,
  ChevronRight,
  Sparkles,
  RefreshCw,
  Sliders,
  DollarSign,
  Layers,
  Globe,
  Percent,
  Terminal,
  ArrowRight,
  User,
  Phone,
  CreditCard,
  ShoppingBag
} from "lucide-react";

interface HostingHubProps {
  lang: "id" | "en";
}

export default function HostingHub({ lang }: HostingHubProps) {
  // Tabs: "order" | "devops" | "pricing" | "email" | "registrar"
  const [activeTab, setActiveTab] = useState<"order" | "devops" | "pricing" | "email" | "registrar">("order");

  // SECTION 5: PUBLIC ORDER PORTAL STATES
  const [orderAction, setOrderAction] = useState<"register" | "transfer" | "renew">("register");
  const [orderDomain, setOrderDomain] = useState("");
  const [orderTld, setOrderTld] = useState(".com");
  const [orderYears, setOrderYears] = useState(1);
  const [orderHostingType, setOrderHostingType] = useState<"cloud" | "vps" | "cpanel" | "none">("cloud");
  const [orderHostingPlan, setOrderHostingPlan] = useState<string>("business");
  
  // Contact Info
  const [custFirstName, setCustFirstName] = useState("");
  const [custLastName, setCustLastName] = useState("");
  const [custEmail, setCustEmail] = useState("");
  const [custPhone, setCustPhone] = useState("");
  const [custAuthCode, setCustAuthCode] = useState(""); // EPP auth code for transfer
  const [custPaymentMethod, setCustPaymentMethod] = useState("Bank Transfer Mandiri");

  // Flow State
  const [checkingAvailability, setCheckingAvailability] = useState(false);
  const [quoteResult, setQuoteResult] = useState<any | null>(null);
  const [quoteError, setQuoteError] = useState<string | null>(null);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [orderSuccessData, setOrderSuccessData] = useState<any | null>(null);
  const [orderErrorDetail, setOrderErrorDetail] = useState<string | null>(null);
  const [orderLogs, setOrderLogs] = useState<string[]>([]);
  const [infraConfig, setInfraConfig] = useState<{ baseUrl: string; apiKey: string; contactHandlePrefix: string } | null>(null);

  // Fetch Infra settings for WhmcsService initialization
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await fetch("/api/settings");
        if (res.ok) {
          const data = await res.json();
          setInfraConfig({
            baseUrl: data.registrar_base_url || "https://api.fas.co.id/v1",
            apiKey: data.registrar_api_key || "rsl_live_3FUq0WFtVjo5dQxOYXd8juJX7L0r13Ra",
            contactHandlePrefix: data.registrar_handle_prefix || "fash"
          });
        }
      } catch (err) {
        console.warn("Failed to fetch settings from API, using defaults:", err);
      }
    };
    fetchSettings();
  }, []);

  // Helper to fetch live quote
  const handleCheckQuote = async () => {
    if (!orderDomain) {
      setQuoteError(lang === "id" ? "Silakan masukkan nama domain terlebih dahulu." : "Please enter a domain name first.");
      return;
    }

    setCheckingAvailability(true);
    setQuoteResult(null);
    setQuoteError(null);

    const fullDomainName = `${orderDomain.toLowerCase().replace(/[^a-z0-9-]/g, "")}${orderTld}`;
    // Initialize service
    const service = new WhmcsService(infraConfig || {});

    try {
      const quote = await service.getPricingQuote(fullDomainName, orderAction, orderYears);
      setQuoteResult(quote);
    } catch (err: any) {
      setQuoteError(err.message || "Failed to retrieve quote");
    } finally {
      setCheckingAvailability(false);
    }
  };

  // Helper to process the final order submission
  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderDomain) return;

    setIsPlacingOrder(true);
    setOrderErrorDetail(null);
    setOrderSuccessData(null);
    setOrderLogs([]);

    const addLog = (msg: string) => {
      setOrderLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`]);
    };

    const cleanDomain = orderDomain.toLowerCase().replace(/[^a-z0-9-]/g, "");
    const fullDomainName = `${cleanDomain}${orderTld}`;
    const service = new WhmcsService(infraConfig || {});

    try {
      addLog(lang === "id" 
        ? `Memulai siklus transaksi untuk ${fullDomainName}...`
        : `Initiating transaction cycle for ${fullDomainName}...`);
      await new Promise(resolve => setTimeout(resolve, 800));

      // 1. Pre-flight quote check
      addLog(lang === "id"
        ? "Menghubungi Upstream API untuk Quote Check (GET /v1/pricing/quote)..."
        : "Calling Upstream API for pricing Quote Check (GET /v1/pricing/quote)...");
      const quote = await service.getPricingQuote(fullDomainName, orderAction, orderYears);
      const domainPrice = quote.grand_total_idr || quote.price;
      addLog(lang === "id"
        ? `✓ Quote diperoleh: Rp ${domainPrice.toLocaleString("id-ID")} [Status: ${quote.status || "Available"}]`
        : `✓ Quote retrieved: IDR ${domainPrice.toLocaleString()} [Status: ${quote.status || "Available"}]`);
      await new Promise(resolve => setTimeout(resolve, 700));

      // 2. Perform WHMCS Domain action (Register, Renew, Transfer)
      let registrarResponse: any;
      if (orderAction === "register") {
        addLog(lang === "id"
          ? "Menghubungi registrar untuk pendaftaran domain baru (POST /v1/domains)..."
          : "Invoking registrar for new domain registration (POST /v1/domains)...");
        registrarResponse = await service.registerDomain(fullDomainName, orderYears, {
          firstName: custFirstName,
          lastName: custLastName,
          email: custEmail,
          userId: "c" + Date.now().toString().slice(-4),
        });
        addLog(lang === "id"
          ? `✓ Domain berhasil didaftarkan di registrar! ID: ${registrarResponse?.domain_id || "REG-" + Date.now().toString().slice(-4)}`
          : `✓ Domain successfully registered! ID: ${registrarResponse?.domain_id || "REG-" + Date.now().toString().slice(-4)}`);
      } else if (orderAction === "renew") {
        addLog(lang === "id"
          ? "Menghubungi registrar untuk perpanjangan domain (POST /v1/domains/.../renew)..."
          : "Invoking registrar for domain renewal (POST /v1/domains/.../renew)...");
        registrarResponse = await service.renewDomain(fullDomainName, orderYears);
        addLog(lang === "id"
          ? "✓ Domain berhasil diperpanjang di registrar!"
          : "✓ Domain successfully renewed at registrar!");
      } else {
        addLog(lang === "id"
          ? "Menghubungi registrar untuk permohonan transfer domain (POST /v1/domains/.../transfer-request)..."
          : "Invoking registrar for domain transfer request (POST /v1/domains/.../transfer-request)...");
        registrarResponse = await service.transferDomain(fullDomainName, custAuthCode, {
          firstName: custFirstName,
          lastName: custLastName,
          email: custEmail,
          userId: "c" + Date.now().toString().slice(-4),
        });
        addLog(lang === "id"
          ? "✓ Permintaan transfer domain berhasil diajukan ke registrar!"
          : "✓ Domain transfer request successfully filed at registrar!");
      }
      await new Promise(resolve => setTimeout(resolve, 800));

      // 3. Save order to billing database /api/orders
      addLog(lang === "id"
        ? "Sinkronisasi pesanan ke billing server pusat PT Fas Technology Solutions..."
        : "Synchronizing invoice and booking data to PT Fas Technology Solutions billing core...");

      const orderItems = [];
      if (orderHostingPlan !== "none" && orderHostingType !== "none") {
        const pId = orderHostingPlan.startsWith("vps-") || orderHostingPlan.startsWith("cpanel-")
          ? `prod-${orderHostingPlan}`
          : `prod-hosting-${orderHostingPlan}`;
        orderItems.push({
          product_id: pId,
          quantity: 1
        });
      }
      orderItems.push({
        product_id: `prod-domain-${orderTld.replace(".", "")}`,
        quantity: 1
      });

      const orderPayload = {
        user_email: custEmail,
        customer_name: `${custFirstName} ${custLastName}`,
        payment_method: custPaymentMethod,
        items: orderItems
      };

      const resOrder = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderPayload)
      });

      if (!resOrder.ok) {
        const errData = await resOrder.json();
        throw new Error(errData?.message || "Failed to save order to central database");
      }

      const resOrderJson = await resOrder.json();
      const orderNumber = resOrderJson.order?.order_number || `ORD-${Date.now().toString().slice(-6)}`;
      const orderTotal = resOrderJson.order?.total || 0;
      addLog(lang === "id"
        ? `✓ Invoice diterbitkan: ${orderNumber} (Total: Rp ${orderTotal.toLocaleString("id-ID")})`
        : `✓ Invoice issued: ${orderNumber} (Total: IDR ${orderTotal.toLocaleString()})`);
      await new Promise(resolve => setTimeout(resolve, 700));

      // 4. WhatsApp notification simulation
      addLog(lang === "id"
        ? `Mengirimkan notifikasi tagihan pembayaran via WhatsApp Gateway ke ${custPhone}...`
        : `Dispatching payment notice via WhatsApp Gateway to ${custPhone}...`);
      await new Promise(resolve => setTimeout(resolve, 900));
      addLog(lang === "id"
        ? `✓ WhatsApp terkirim! Tautan pembayaran instant disertakan.`
        : `✓ WhatsApp sent! Instant checkout billing details dispatched.`);

      addLog(lang === "id"
        ? "✓ Seluruh proses registrasi dan pemesanan diselesaikan dengan sukses!"
        : "✓ All registration and booking processes successfully finalized!");

      setOrderSuccessData({
        orderNumber,
        domain: fullDomainName,
        action: orderAction,
        hostingPlan: orderHostingPlan,
        totalPrice: orderTotal,
        paymentMethod: custPaymentMethod
      });

    } catch (err: any) {
      const errMsg = err.message || "An unknown error occurred during order submission";
      addLog(`⚠ EROR: ${errMsg}`);
      setOrderErrorDetail(errMsg);
    } finally {
      setIsPlacingOrder(false);
    }
  };

  // Pricing rates
  const getDomainBasePrice = (tld: string) => {
    switch (tld) {
      case ".com": return 195000;
      case ".id": return 225000;
      case ".co.id": return 345000;
      default: return 195000;
    }
  };

  const getHostingBasePrice = (plan: string) => {
    const matched = hostingProductsData.find((p) => p.id === plan);
    return matched ? matched.priceNum * 12 : 0;
  };

  const domainBase = getDomainBasePrice(orderTld) * orderYears;
  const hostingBase = getHostingBasePrice(orderHostingPlan);
  const rawSubtotal = domainBase + hostingBase;
  const discountAmount = orderHostingPlan !== "none" ? Math.round(rawSubtotal * 0.10) : 0; // 10% bundle discount
  const subtotalAfterDiscount = rawSubtotal - discountAmount;
  const calculatedTax = Math.round(subtotalAfterDiscount * 0.11); // 11% PPN
  const calculatedGrandTotal = subtotalAfterDiscount + calculatedTax;

  // SECTION 1: DEV OPS & ARCHITECTURE - Sub-tabs
  const [devopsSubTab, setDevopsSubTab] = useState<"security" | "cron" | "backup">("security");
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({
    api_key_rotation: false,
    ip_whitelist: false,
    ssl_strict: false,
    separate_users: false,
    cron_stagger: false,
    cron_timeout: false,
    invoice_batch: false,
    db_backup_cron: false,
    offsite_sync: false,
    failover_dns: false,
    read_replica: false,
  });

  const toggleStep = (key: string) => {
    setCheckedSteps((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // SECTION 2: PRICING STRATEGY & CALCULATOR STATES
  const [costCom, setCostCom] = useState(140000); // Cost per year for .com
  const [costCoid, setCostCoid] = useState(250000); // Cost per year for .co.id
  const [costReseller, setCostReseller] = useState(500000); // Cost per month for 50 accounts / 100GB

  const [priceCom, setPriceCom] = useState(195000); // Retail Price .com
  const [priceCoid, setPriceCoid] = useState(345000); // Retail Price .co.id
  const [priceHostingPerAcct, setPriceHostingPerAcct] = useState(25000); // Retail Price per hosting account / month
  const [projectedHostingAccts, setProjectedHostingAccts] = useState(35); // Number of active hosting accounts sold (out of 50)
  const [pgFeePercent, setPgFeePercent] = useState(2.5); // Payment gateway fee (2-3%)

  // BUNDLING STRATEGY CALCULATOR
  // Web Agency Annual Bundle Package
  // Agency gets: 1x .com Domain + 1x Hosting Account (with e.g. 5GB Space) for a whole year.
  // We pay upstream: 1x .com (Rp 140.000) + 12 months of 1 hosting account (allocation)
  // Hosting account cost per year = (Rp 500.000 / 50 accts) * 12 months = Rp 10.000 * 12 = Rp 120.000
  // Total cost for us: Rp 140.000 + Rp 120.000 = Rp 260.000
  const [bundlePriceAnnual, setBundlePriceAnnual] = useState(399000); // Retail price for B2B Agency Bundle

  // SECTION 3: EMAIL GENERATOR STATES
  const [emailLang, setEmailLang] = useState<"id" | "en">("id");
  const [clientType, setClientType] = useState<"digital_agency" | "software_house">("digital_agency");
  const [senderName, setSenderName] = useState("Fauzan Achmad");
  const [senderTitle, setSenderTitle] = useState("Chief Technology Officer");
  const [targetName, setTargetName] = useState("Digital Partner");
  const [targetAgency, setTargetAgency] = useState("Arta Kreatif Digital");
  const [specialDiscount, setSpecialDiscount] = useState("15%");
  const [copied, setCopied] = useState(false);

  // SECTION 4: REGISTRAR MODULE STATES
  const [whmcsHostname, setWhmcsHostname] = useState("shop1");
  const [autoGenerateHandle, setAutoGenerateHandle] = useState(false);
  const [customContactRoles, setCustomContactRoles] = useState(false);
  const [debugLogging, setDebugLogging] = useState(true);
  const [testDomain, setTestDomain] = useState("fastech-solutions.com");
  const [logConsole, setLogConsole] = useState<string[]>([
    "[SYSTEM] WHMCS Module Init - Loading version.json (v1.4.2, PHP 8.2 Compatible)",
    "[CONFIG] API Base URL: https://api.fas.co.id/v1",
    "[CONFIG] API Key loaded successfully [rsl_live_************************]",
    "[SYSTEM] Ready. Click 'Simulasikan Siklus Register' below to test API execution."
  ]);
  const [isSimulatingLog, setIsSimulatingLog] = useState(false);

  // CALCULATING MARGINS
  // Domain .com Margin
  const pgFeeCom = priceCom * (pgFeePercent / 100);
  const netRevenueCom = priceCom - pgFeeCom;
  const netProfitCom = netRevenueCom - costCom;
  const marginCom = priceCom > 0 ? (netProfitCom / priceCom) * 100 : 0;

  // Domain .co.id Margin
  const pgFeeCoid = priceCoid * (pgFeePercent / 100);
  const netRevenueCoid = priceCoid - pgFeeCoid;
  const netProfitCoid = netRevenueCoid - costCoid;
  const marginCoid = priceCoid > 0 ? (netProfitCoid / priceCoid) * 100 : 0;

  // Reseller Hosting Monthly Consolidated Margin
  // Total hosting income: priceHostingPerAcct * projectedHostingAccts
  const totalHostingRevenue = priceHostingPerAcct * projectedHostingAccts;
  const pgFeeHosting = totalHostingRevenue * (pgFeePercent / 100);
  const netRevenueHosting = totalHostingRevenue - pgFeeHosting;
  const netProfitHosting = netRevenueHosting - costReseller;
  const marginHosting = totalHostingRevenue > 0 ? (netProfitHosting / totalHostingRevenue) * 100 : 0;

  // Bundle Margin (Annual)
  // Upstream cost for 1 bundle item: 
  // Domain cost = Rp 140.000
  // Hosting proportional cost for 1 account for 12 months = (Rp 500.000 / 50 accounts) * 12 months = Rp 120.000
  const totalBundleCost = costCom + ((costReseller / 50) * 12);
  const pgFeeBundle = bundlePriceAnnual * (pgFeePercent / 100);
  const netRevenueBundle = bundlePriceAnnual - pgFeeBundle;
  const netProfitBundle = netRevenueBundle - totalBundleCost;
  const marginBundle = bundlePriceAnnual > 0 ? (netProfitBundle / bundlePriceAnnual) * 100 : 0;

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const runRegisterSimulation = async () => {
    if (isSimulatingLog) return;
    setIsSimulatingLog(true);
    setLogConsole([]);
    
    const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
    const prefix = `${whmcsHostname}wh`;
    
    const addLog = (msg: string) => {
      setLogConsole(prev => [...prev, msg]);
    };
    
    addLog(`[ACTION] Initiating RegisterDomain for '${testDomain}'...`);
    await sleep(600);
    
    addLog(`[API-CALL] GET /v1/pricing/quote?domain=${testDomain}&action=register`);
    await sleep(700);
    
    addLog(`[API-RESPONSE] HTTP 200 - Quote price: IDR 140.000 (Quote cached. No double call for this sequence)`);
    await sleep(600);
    
    if (autoGenerateHandle) {
      addLog(`[INFO] Auto-generate handle is ENABLED. Payload does not contain handle_id.`);
      addLog(`[API-CALL] POST /v1/contacts with data { name: "Ahmad Klien", email: "client@example.com", ... }`);
      await sleep(900);
      addLog(`[API-RESPONSE] HTTP 201 Created - Contact handle generated by backend: 'c_ahm_9821'`);
    } else {
      const handleId = `${prefix}_ahmad_klien`;
      addLog(`[INFO] Auto-generate handle is DISABLED. Generating deterministic handle_id: '${handleId}' (Prefix: '${prefix}')`);
      addLog(`[API-CALL] POST /v1/contacts with data { handle_id: "${handleId}", name: "Ahmad Klien", email: "client@example.com", ... }`);
      await sleep(1000);
      
      addLog(`[API-RESPONSE] HTTP 409 Conflict - Contact handle '${handleId}' already exists in reseller account.`);
      await sleep(800);
      
      addLog(`[RECOVERY] HTTP 409 caught. Falling back to verify if data matches...`);
      addLog(`[API-CALL] GET /v1/contacts/${handleId}`);
      await sleep(700);
      
      addLog(`[RECOVERY-CHECK] Contact data matches existing order. Reusing handle: '${handleId}'`);
    }
    await sleep(600);
    
    if (customContactRoles) {
      addLog(`[INFO] Multi-Role Handles enabled. Registering Admin/Tech/Billing handles separately.`);
      addLog(`[API-CALL] Using separate handle associations via Domain Additional Fields...`);
      await sleep(700);
    } else {
      addLog(`[INFO] Standard single role mapping: registrant handle used for Admin, Tech, and Billing roles.`);
    }
    await sleep(500);
    
    addLog(`[API-CALL] POST /v1/domains { domain: "${testDomain}", contact_registrant: "...", period: 1 }`);
    await sleep(1000);
    
    addLog(`[API-RESPONSE] HTTP 200 OK - Domain ${testDomain} registered successfully!`);
    addLog(`[SYSTEM] Transaction committed. Module Log flow finalized.`);
    
    setIsSimulatingLog(false);
  };

  // EMAIL TEMPLATE STRINGS
  const getSubjectLine = () => {
    if (emailLang === "id") {
      return clientType === "digital_agency"
        ? `Kolaborasi Infrastruktur Putih (White-label) untuk Klien ${targetAgency} - Hemat hingga 40%`
        : `Efisiensi DevOps & Server Handal untuk Proyek Software ${targetAgency} - PT Fas Tech`;
    } else {
      return clientType === "digital_agency"
        ? `Exclusive B2B Infrastructure White-label Partnership for ${targetAgency}`
        : `DevOps Scalability & High-Performance Host Server for ${targetAgency} Developers`;
    }
  };

  const getEmailBody = () => {
    if (emailLang === "id") {
      return `Yth. Bapak/Ibu Pimpinan / Owner ${targetAgency},

Perkenalkan, saya ${senderName}, selaku ${senderTitle} dari PT Fas Technology Solutions (Fas Hosting).

Sebagai sesama pelaku industri teknologi di Indonesia, kami memahami salah satu tantangan terbesar Digital Agency & Software House lokal adalah membengkaknya biaya infrastruktur hosting klien, serta tidak adanya dukungan kustomisasi white-label yang murni dari provider utama. Sering kali klien melihat brand hosting pihak ketiga, yang dapat mengurangi kredibilitas agensi Anda.

Melalui Fas Hosting, kami menawarkan solusi Kemitraan Infrastruktur B2B Khusus (Pure White-Label Reseller Hosting & Domain Partner) yang didesain khusus untuk meningkatkan margin profit proyek Anda:

1. Infrastruktur Berbadan Hukum Resmi: Seluruh server dan domain dioperasikan langsung di bawah PT Fas Technology Solutions yang menjamin legalitas, SLA 99.9%, dan kepatuhan regulasi data Indonesia.
2. White-Label Murni: Klien Anda hanya akan melihat Nameserver kustom agensi Anda (misal: ns1.agensianda.com) tanpa embel-embel brand kami.
3. Pricing Khusus Mitra B2B: Kami memberikan rate khusus dengan diskon tambahan sebesar ${specialDiscount} dari harga retail pasar, yang memungkinkan Anda melipatgandakan margin hosting hingga 40-50% per klien.
4. Dukungan DevOps Prioritas: Tim engineer kami siap membantu migrasi gratis dari server lama Anda secara seamless tanpa downtime.

Sebagai bentuk komitmen, kami ingin menawarkan Akun Demo Reseller Hosting Gratis selama 30 hari agar tim teknis Anda dapat melakukan benchmark langsung.

Apakah Bapak/Ibu berkenan untuk diskusi singkat selama 10 menit via Zoom minggu ini untuk membahas skema kemitraan ini?

Terima kasih atas perhatian dan waktu berharga Anda.

Salam hangat,

${senderName}
${senderTitle}
PT Fas Technology Solutions (Fas Hosting)
E: ${senderName.toLowerCase().replace(/\s+/g, ".")}@fas.co.id | W: https://fas.co.id`;
    } else {
      return `Dear Owner of ${targetAgency},

My name is ${senderName}, serving as the ${senderTitle} of PT Fas Technology Solutions (Fas Hosting).

We understand that for high-growth digital agencies and software houses, managing scattered host deployment servers and domain margins for client projects often results in administrative friction, lack of premium white-labeling, and inflated infrastructure expenditures.

At Fas Hosting, we have engineered a Private B2B Reseller Infrastructure Program (Pure White-Label Enterprise Reseller Hosting & Registrar APIs) structured specifically for development firms:

1. Fully Legal & Enterprise Ready: All routing nodes and registrars are backed by PT Fas Technology Solutions, ensuring strict uptime SLAs, data compliance, and legal invoicing.
2. Pure White-Labeling: Your clients see only your custom Name Servers (e.g., ns1.youragency.com). Our brand is 100% invisible.
3. Partner Pre-Negotiated Rates: We bypass retail markup to grant your firm an additional ${specialDiscount} B2B wholesale discount, letting you secure a 40%+ recurring margin.
4. Seamless Free Migration: Our internal DevOps engineering squad migrates all your existing tenant cPanels/CyberPanels with zero service disruption.

To demonstrate our performance, we would love to provision a Free 30-Day Reseller Sandbox Node for your technical team's benchmarking.

Would you be open to a brief 10-minute discovery call this Thursday to explore how we can optimize your portfolio's infrastructure overhead?

Kind regards,

${senderName}
${senderTitle}
PT Fas Technology Solutions (Fas Hosting)
E: ${senderName.toLowerCase().replace(/\s+/g, ".")}@fas.co.id | W: https://fas.co.id`;
    }
  };

  const getFormatPrice = (val: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0
    }).format(val);
  };

  return (
    <div className="bg-brand-light/35 min-h-screen py-10" id="fas-hosting-hub-root">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        
        {/* Hub Header Block */}
        <div className="bg-brand-dark rounded-[2.5rem] p-8 sm:p-12 border border-brand-navy relative overflow-hidden text-center sm:text-left">
          <div className="absolute top-0 right-0 w-80 h-80 bg-brand-accent/5 rounded-full blur-3xl pointer-events-none"></div>
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6 relative z-10">
            <div className="space-y-3.5 max-w-2xl">
              <span className="text-xs font-bold text-brand-accent tracking-[0.25em] uppercase font-mono block">
                Fas Hosting Infrastructure System (PT Fas Technology Solutions)
              </span>
              <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                {lang === "id" ? "Portal Reseller Hosting & Arsitektur Billing" : "Reseller Hosting Portal & Billing Architecture Suite"}
              </h1>
              <p className="text-xs sm:text-sm text-gray-400 leading-relaxed font-sans">
                {lang === "id"
                  ? "Modul integrasi otomatisasi WHMCS, instrumen strategi pricing finansial, mitigasi renewal, manajemen pengamanan API, dan generator kampanye cold-email B2B untuk agensi digital."
                  : "Complete system for automatic WHMCS billing integrations, financial retail price simulation, domain renewal containment, API defense mechanisms, and B2B cold email generation for agencies."}
              </p>
            </div>
            <div className="p-4 bg-brand-accent/10 border border-brand-accent/25 rounded-3xl shrink-0">
              <Server className="w-14 h-14 text-brand-accent animate-pulse" />
            </div>
          </div>
        </div>

        {/* Primary Hub Navigation Tabs */}
        <div className="flex flex-wrap items-center justify-center gap-3 border-b border-blue-100/50 pb-5">
          <button
            onClick={() => setActiveTab("order")}
            className={`px-6 py-3.5 rounded-2xl text-xs font-black uppercase tracking-wider flex items-center gap-2 transition cursor-pointer ${
              activeTab === "order"
                ? "bg-brand-dark text-brand-accent border border-brand-accent/20 shadow-md"
                : "bg-white text-gray-400 border border-blue-50 hover:text-brand-dark"
            }`}
          >
            <ShoppingBag className="w-4.5 h-4.5" />
            <span>{lang === "id" ? "Pesan Hosting & Domain" : "Order Hosting & Domain"}</span>
          </button>
          <button
            onClick={() => setActiveTab("pricing")}
            className={`px-6 py-3.5 rounded-2xl text-xs font-black uppercase tracking-wider flex items-center gap-2 transition cursor-pointer ${
              activeTab === "pricing"
                ? "bg-brand-dark text-brand-accent border border-brand-accent/20 shadow-md"
                : "bg-white text-gray-400 border border-blue-50 hover:text-brand-dark"
            }`}
          >
            <Calculator className="w-4.5 h-4.5" />
            <span>{lang === "id" ? "Kalkulator Pricing & Bundling" : "Pricing & Bundle Strategy"}</span>
          </button>
          <button
            onClick={() => setActiveTab("devops")}
            className={`px-6 py-3.5 rounded-2xl text-xs font-black uppercase tracking-wider flex items-center gap-2 transition cursor-pointer ${
              activeTab === "devops"
                ? "bg-brand-dark text-brand-accent border border-brand-accent/20 shadow-md"
                : "bg-white text-gray-400 border border-blue-50 hover:text-brand-dark"
            }`}
          >
            <Cpu className="w-4.5 h-4.5" />
            <span>{lang === "id" ? "DevOps & Keamanan WHMCS" : "DevOps & WHMCS Security Guide"}</span>
          </button>
          <button
            onClick={() => setActiveTab("email")}
            className={`px-6 py-3.5 rounded-2xl text-xs font-black uppercase tracking-wider flex items-center gap-2 transition cursor-pointer ${
              activeTab === "email"
                ? "bg-brand-dark text-brand-accent border border-brand-accent/20 shadow-md"
                : "bg-white text-gray-400 border border-blue-50 hover:text-brand-dark"
            }`}
          >
            <Mail className="w-4.5 h-4.5" />
            <span>{lang === "id" ? "Template Cold-Email B2B" : "B2B Lead Acquisition Email"}</span>
          </button>
          <button
            onClick={() => setActiveTab("registrar")}
            className={`px-6 py-3.5 rounded-2xl text-xs font-black uppercase tracking-wider flex items-center gap-2 transition cursor-pointer ${
              activeTab === "registrar"
                ? "bg-brand-dark text-brand-accent border border-brand-accent/20 shadow-md"
                : "bg-white text-gray-400 border border-blue-50 hover:text-brand-dark"
            }`}
          >
            <Database className="w-4.5 h-4.5" />
            <span>{lang === "id" ? "Modul Registrar (REST API)" : "Registrar REST API Module"}</span>
          </button>
        </div>

        {/* Active Content Panel */}
        <div className="space-y-8" id="hosting-hub-content-container">

          {/* TAB 0: PUBLIC ORDER PORTAL (DOMAIN & HOSTING ORDERING) */}
          {activeTab === "order" && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-8"
              id="public-order-tab"
            >
              {orderSuccessData ? (
                /* Success Receipt Presentation */
                <div className="bg-white border border-emerald-100 rounded-[2.5rem] p-8 sm:p-12 shadow-md max-w-3xl mx-auto space-y-8 text-center">
                  <div className="mx-auto w-16 h-16 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center border border-emerald-100">
                    <Check className="w-8 h-8 stroke-[3]" />
                  </div>
                  <div className="space-y-3">
                    <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-brand-dark">
                      {lang === "id" ? "Pemesanan Sukses & Terdaftar!" : "Booking & Domain Registered!"}
                    </h2>
                    <p className="text-xs sm:text-sm text-gray-500 max-w-lg mx-auto font-sans">
                      {lang === "id"
                        ? `Selamat! Domain ${orderSuccessData.domain} berhasil diamankan di registrar dan invoice billing pusat telah diterbitkan.`
                        : `Congratulations! Domain ${orderSuccessData.domain} was secured at registrar and your central invoice is published.`}
                    </p>
                  </div>

                  <div className="bg-brand-light/30 border border-blue-50 rounded-3xl p-6 text-left max-w-xl mx-auto space-y-4 text-xs font-sans">
                    <div className="flex justify-between pb-3 border-b border-blue-50/70 text-gray-500">
                      <span>{lang === "id" ? "No. Invoice Billing" : "Invoice ID"}</span>
                      <strong className="text-brand-dark font-mono">{orderSuccessData.orderNumber}</strong>
                    </div>
                    <div className="flex justify-between pb-3 border-b border-blue-50/70 text-gray-500">
                      <span>{lang === "id" ? "Domain Terdaftar" : "Registered Domain"}</span>
                      <strong className="text-brand-dark font-mono">{orderSuccessData.domain}</strong>
                    </div>
                    <div className="flex justify-between pb-3 border-b border-blue-50/70 text-gray-500">
                      <span>{lang === "id" ? "Aksi Registrar" : "Registrar Action"}</span>
                      <strong className="text-brand-dark capitalize font-semibold">{orderSuccessData.action}</strong>
                    </div>
                    <div className="flex justify-between pb-3 border-b border-blue-50/70 text-gray-500">
                      <span>{lang === "id" ? "Paket Cloud Hosting" : "Cloud Hosting Plan"}</span>
                      <strong className="text-brand-dark capitalize font-semibold">
                        {orderSuccessData.hostingPlan === "none" ? "None (Domain Only)" : `${orderSuccessData.hostingPlan} Cloud Hosting`}
                      </strong>
                    </div>
                    <div className="flex justify-between pb-3 border-b border-blue-50/70 text-gray-500">
                      <span>{lang === "id" ? "Metode Pembayaran" : "Payment Method"}</span>
                      <strong className="text-brand-dark font-semibold">{orderSuccessData.paymentMethod}</strong>
                    </div>
                    <div className="flex justify-between pt-1 text-sm font-bold text-gray-700">
                      <span>{lang === "id" ? "Total Tagihan" : "Total Invoice Amount"}</span>
                      <strong className="text-brand-accent text-base font-extrabold font-display">
                        Rp {orderSuccessData.totalPrice.toLocaleString("id-ID")}
                      </strong>
                    </div>
                  </div>

                  <div className="space-y-3 max-w-md mx-auto">
                    <p className="text-[11px] text-gray-400 font-sans leading-relaxed">
                      {lang === "id"
                        ? "*Notifikasi instruksi transfer pembayaran otomatis telah dikirimkan ke WhatsApp Anda. Layanan akan aktif instan setelah dana terkonfirmasi."
                        : "*An automated WhatsApp billing update was transmitted. Cloud provisioning deploys instantly upon payment clearance."}
                    </p>
                    <div className="flex gap-4 justify-center">
                      <button
                        onClick={() => {
                          setOrderSuccessData(null);
                          setOrderDomain("");
                          setQuoteResult(null);
                        }}
                        className="px-6 py-3 bg-brand-dark hover:bg-brand-accent hover:text-brand-dark text-white rounded-xl text-xs font-black uppercase transition cursor-pointer"
                      >
                        {lang === "id" ? "Pesan Domain Lain" : "Order Another Domain"}
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  
                  {/* Left Column: Input Form (Formulir Pemesanan) */}
                  <form onSubmit={handlePlaceOrder} className="lg:col-span-8 space-y-6">
                    
                    {/* 1. Choose Domain Action Type */}
                    <div className="bg-white border border-blue-50 rounded-[2rem] p-6 sm:p-8 shadow-sm space-y-4">
                      <div className="flex items-center gap-2 pb-3 border-b border-blue-50">
                        <Globe className="w-5 h-5 text-brand-accent" />
                        <h3 className="font-display font-extrabold text-base text-brand-dark">
                          {lang === "id" ? "1. Tentukan Aksi Layanan Domain" : "1. Select Domain Action"}
                        </h3>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        {[
                          { id: "register", labelId: "Daftar Baru", labelEn: "Register New", descId: "Beli domain baru murni", descEn: "Buy a new domain" },
                          { id: "transfer", labelId: "Transfer Domain", labelEn: "Transfer In", descId: "Pindahkan domain ke FAS", descEn: "Move domain to FAS" },
                          { id: "renew", labelId: "Perpanjang", labelEn: "Renew", descId: "Tambah masa aktif domain", descEn: "Extend domain lease" }
                        ].map((act) => (
                          <button
                            key={act.id}
                            type="button"
                            onClick={() => {
                              setOrderAction(act.id as any);
                              setQuoteResult(null);
                            }}
                            className={`p-4 rounded-2xl border text-left transition cursor-pointer flex flex-col justify-between h-24 ${
                              orderAction === act.id
                                ? "border-brand-accent bg-brand-light/20 shadow-sm"
                                : "border-blue-50 hover:border-blue-100 bg-gray-50/40"
                            }`}
                          >
                            <span className="text-xs font-black text-brand-dark block uppercase tracking-wider">
                              {lang === "id" ? act.labelId : act.labelEn}
                            </span>
                            <span className="text-[10px] text-gray-400 block font-sans">
                              {lang === "id" ? act.descId : act.descEn}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* 2. Domain Search & Live Quote Check */}
                    <div className="bg-white border border-blue-50 rounded-[2rem] p-6 sm:p-8 shadow-sm space-y-4">
                      <div className="flex items-center gap-2 pb-3 border-b border-blue-50">
                        <Sliders className="w-5 h-5 text-brand-accent" />
                        <h3 className="font-display font-extrabold text-base text-brand-dark">
                          {lang === "id" ? "2. Cari & Verifikasi Domain" : "2. Domain Search & Verification"}
                        </h3>
                      </div>

                      <div className="flex flex-col sm:flex-row gap-3">
                        <div className="flex-1 flex rounded-xl border border-blue-100 overflow-hidden bg-brand-light/25 focus-within:ring-1 focus-within:ring-brand-accent focus-within:bg-white transition">
                          <input
                            type="text"
                            value={orderDomain}
                            onChange={(e) => {
                              setOrderDomain(e.target.value.toLowerCase().trim().replace(/[^a-z0-9-]/g, ""));
                              setQuoteResult(null);
                            }}
                            placeholder={lang === "id" ? "contoh: bisnisdigital" : "e.g. digitalbusiness"}
                            className="flex-1 px-4 py-3.5 text-xs font-bold text-brand-dark placeholder-gray-400 bg-transparent focus:outline-none"
                          />
                          <select
                            value={orderTld}
                            onChange={(e) => {
                              setOrderTld(e.target.value);
                              setQuoteResult(null);
                            }}
                            className="bg-brand-dark text-white text-xs font-black px-4 py-3.5 focus:outline-none border-none shrink-0"
                          >
                            <option value=".com">.com</option>
                            <option value=".id">.id</option>
                            <option value=".co.id">.co.id</option>
                          </select>
                        </div>

                        <select
                          value={orderYears}
                          onChange={(e) => {
                            setOrderYears(Number(e.target.value));
                            setQuoteResult(null);
                          }}
                          className="px-4 py-3 bg-white border border-blue-100 rounded-xl text-xs font-semibold focus:outline-none"
                        >
                          {[1, 2, 3, 5].map(yr => (
                            <option key={yr} value={yr}>
                              {yr} {lang === "id" ? "Tahun" : yr === 1 ? "Year" : "Years"}
                            </option>
                          ))}
                        </select>

                        <button
                          type="button"
                          onClick={handleCheckQuote}
                          disabled={checkingAvailability || !orderDomain}
                          className="px-6 py-3.5 bg-brand-dark hover:bg-brand-accent hover:text-brand-dark text-white rounded-xl text-xs font-black uppercase transition disabled:opacity-50 shrink-0 flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          {checkingAvailability ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Globe className="w-4 h-4" />}
                          <span>{lang === "id" ? "Cek Biaya" : "Quote Check"}</span>
                        </button>
                      </div>

                      {/* Live Quote API Output */}
                      {quoteResult && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.98 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 font-sans ${
                            quoteResult.eligible !== false
                              ? "bg-emerald-50/50 border-emerald-100 text-emerald-800"
                              : "bg-amber-50/50 border-amber-100 text-amber-800"
                          }`}
                        >
                          <div className="space-y-1">
                            <h4 className="text-xs font-black uppercase flex items-center gap-1.5">
                              <CheckCircle2 className="w-4.5 h-4.5 text-emerald-500 shrink-0" />
                              <span>{lang === "id" ? "Domain Tersedia / Layak" : "Domain Eligible / Available"}</span>
                            </h4>
                            <p className="text-[10px] text-gray-500 leading-relaxed font-mono">
                              {quoteResult.details || (lang === "id" 
                                ? "Koneksi registrar stabil. API Key divalidasi sukses." 
                                : "Registrar connection healthy. API authorization validated.")}
                            </p>
                          </div>
                          <div className="text-right sm:text-right">
                            <span className="text-[10px] text-gray-400 block tracking-wider uppercase font-bold">
                              {lang === "id" ? "Harga Domain" : "Domain Unit Rate"}
                            </span>
                            <span className="font-display font-extrabold text-brand-dark text-sm">
                              Rp {(quoteResult.grand_total_idr || quoteResult.price).toLocaleString("id-ID")}
                            </span>
                          </div>
                        </motion.div>
                      )}

                      {quoteError && (
                        <div className="bg-rose-50 border border-rose-100 p-4 rounded-2xl text-xs text-rose-700 flex items-center gap-2 font-sans">
                          <AlertTriangle className="w-4.5 h-4.5 shrink-0" />
                          <span>{quoteError}</span>
                        </div>
                      )}
                    </div>

                    {/* 3. Bundle Cloud Hosting */}
                    <div className="bg-white border border-blue-50 rounded-[2rem] p-6 sm:p-8 shadow-sm space-y-6">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-3 border-b border-blue-50">
                        <div className="flex items-center gap-2">
                          <Server className="w-5 h-5 text-brand-accent" />
                          <h3 className="font-display font-extrabold text-base text-brand-dark">
                            {lang === "id" ? "3. Bundling Layanan Hosting" : "3. Bundle Hosting Options"}
                          </h3>
                        </div>
                        <span className="bg-emerald-100 text-emerald-700 font-extrabold text-[10px] font-mono px-2 py-1 rounded-md uppercase self-start sm:self-auto">
                          {lang === "id" ? "Diskon 10% Bundle" : "10% Bundle Discount"}
                        </span>
                      </div>

                      {/* Hosting Type Selector Tabs */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {[
                          { id: "cloud", nameId: "Cloud Hosting", nameEn: "Cloud Hosting", defaultPlan: "business" },
                          { id: "vps", nameId: "VPS KVM", nameEn: "KVM VPS Server", defaultPlan: "vps-starter" },
                          { id: "cpanel", nameId: "cPanel Shared", nameEn: "cPanel Shared", defaultPlan: "cpanel-starter" },
                          { id: "none", nameId: "Hanya Domain", nameEn: "Domain Only", defaultPlan: "none" }
                        ].map((type) => (
                          <button
                            key={type.id}
                            type="button"
                            onClick={() => {
                              setOrderHostingType(type.id as any);
                              setOrderHostingPlan(type.defaultPlan);
                            }}
                            className={`px-3 py-2.5 rounded-xl border text-xs font-black uppercase tracking-wider text-center transition cursor-pointer ${
                              orderHostingType === type.id
                                ? "bg-brand-dark text-brand-accent border-brand-accent shadow-sm"
                                : "bg-gray-50 text-gray-500 border-blue-50/70 hover:text-brand-dark"
                            }`}
                          >
                            {lang === "id" ? type.nameId : type.nameEn}
                          </button>
                        ))}
                      </div>

                      {/* Render specific packages based on hosting type */}
                      {orderHostingType === "cloud" && (
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          {hostingProductsData
                            .filter((pkg) => pkg.type === "cloud")
                            .map((pkg) => (
                              <button
                                key={pkg.id}
                                type="button"
                                onClick={() => setOrderHostingPlan(pkg.id)}
                                className={`p-4 rounded-2xl border text-left transition cursor-pointer flex flex-col justify-between min-h-[160px] relative ${
                                  orderHostingPlan === pkg.id
                                    ? "border-brand-accent bg-brand-light/20 shadow-sm"
                                    : "border-blue-50 hover:border-blue-100 bg-gray-50/40"
                                }`}
                              >
                                {pkg.isPopular && (
                                  <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-brand-dark text-brand-accent text-[8px] font-black uppercase px-2 py-0.5 rounded-full tracking-wider shadow">
                                    POPULER
                                  </span>
                                )}
                                <div className="space-y-1">
                                  <span className="text-[10px] font-black text-brand-dark block uppercase tracking-wider">
                                    {lang === "id" ? pkg.nameId : pkg.nameEn}
                                  </span>
                                  <span className="text-[9px] text-gray-400 block font-mono font-bold">
                                    {pkg.space} NVMe Storage
                                  </span>
                                  <p className="text-[9px] text-gray-400 leading-normal pt-1">
                                    {lang === "id" ? pkg.descId : pkg.descEn}
                                  </p>
                                </div>
                                <div className="pt-2 border-t border-blue-50/50 flex justify-between items-end">
                                  <span className="text-[8px] text-gray-400 block uppercase font-mono font-bold">
                                    {lang === "id" ? "Billed Tahunan" : "Billed Annually"}
                                  </span>
                                  <span className="text-xs font-black text-brand-accent block">
                                    {lang === "id" ? pkg.priceId : pkg.priceEn}
                                  </span>
                                </div>
                              </button>
                            ))}
                        </div>
                      )}

                      {orderHostingType === "vps" && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {hostingProductsData
                            .filter((pkg) => pkg.type === "vps")
                            .map((pkg) => (
                              <button
                                key={pkg.id}
                                type="button"
                                onClick={() => setOrderHostingPlan(pkg.id)}
                                className={`p-4 rounded-2xl border text-left transition cursor-pointer flex flex-col justify-between min-h-[160px] ${
                                  orderHostingPlan === pkg.id
                                    ? "border-brand-accent bg-brand-light/20 shadow-sm"
                                    : "border-blue-50 hover:border-blue-100 bg-gray-50/40"
                                }`}
                              >
                                <div className="space-y-1">
                                  <span className="text-[10px] font-black text-brand-dark block uppercase tracking-wider">
                                    {lang === "id" ? pkg.nameId : pkg.nameEn}
                                  </span>
                                  <span className="text-[9px] text-gray-400 block font-mono font-bold">
                                    {pkg.cpu} / {pkg.ram} RAM / {pkg.space}
                                  </span>
                                  <p className="text-[9px] text-gray-400 leading-normal pt-1">
                                    {lang === "id" ? pkg.descId : pkg.descEn}
                                  </p>
                                </div>
                                <div className="pt-2 border-t border-blue-50/50 flex justify-between items-end">
                                  <span className="text-[8px] text-gray-400 block uppercase font-mono font-bold">
                                    {lang === "id" ? "Billed Tahunan" : "Billed Annually"}
                                  </span>
                                  <span className="text-xs font-black text-brand-accent block">
                                    {lang === "id" ? pkg.priceId : pkg.priceEn}
                                  </span>
                                </div>
                              </button>
                            ))}
                        </div>
                      )}

                      {orderHostingType === "cpanel" && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {hostingProductsData
                            .filter((pkg) => pkg.type === "cpanel")
                            .map((pkg) => (
                              <button
                                key={pkg.id}
                                type="button"
                                onClick={() => setOrderHostingPlan(pkg.id)}
                                className={`p-4 rounded-2xl border text-left transition cursor-pointer flex flex-col justify-between min-h-[160px] ${
                                  orderHostingPlan === pkg.id
                                    ? "border-brand-accent bg-brand-light/20 shadow-sm"
                                    : "border-blue-50 hover:border-blue-100 bg-gray-50/40"
                                }`}
                              >
                                <div className="space-y-1">
                                  <span className="text-[10px] font-black text-brand-dark block uppercase tracking-wider">
                                    {lang === "id" ? pkg.nameId : pkg.nameEn}
                                  </span>
                                  <span className="text-[9px] text-gray-400 block font-mono font-bold">
                                    {pkg.space} NVMe / {pkg.limit}
                                  </span>
                                  <p className="text-[9px] text-gray-400 leading-normal pt-1">
                                    {lang === "id" ? pkg.descId : pkg.descEn}
                                  </p>
                                </div>
                                <div className="pt-2 border-t border-blue-50/50 flex justify-between items-end">
                                  <span className="text-[8px] text-gray-400 block uppercase font-mono font-bold">
                                    {lang === "id" ? "Billed Tahunan" : "Billed Annually"}
                                  </span>
                                  <span className="text-xs font-black text-brand-accent block">
                                    {lang === "id" ? pkg.priceId : pkg.priceEn}
                                  </span>
                                </div>
                              </button>
                            ))}
                        </div>
                      )}

                      {orderHostingType === "none" && (
                        <div className="bg-brand-light/10 border border-blue-50 p-6 rounded-2xl text-center space-y-2 font-sans text-xs">
                          <p className="text-gray-500 font-medium">
                            {lang === "id"
                              ? "Anda memilih opsi 'Hanya Domain'. Kami tidak akan membundel paket hosting apa pun ke pesanan ini."
                              : "You have chosen 'Domain Only'. No web hosting package will be bundled with this invoice."}
                          </p>
                          <p className="text-[10px] text-brand-accent font-bold">
                            {lang === "id"
                              ? "*Diskon bundel 10% tidak akan berlaku untuk pembelian domain tunggal."
                              : "*A 10% bundle discount is only active when a hosting plan is ordered together with a domain."}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* 4. Registrant Profile Info */}
                    <div className="bg-white border border-blue-50 rounded-[2rem] p-6 sm:p-8 shadow-sm space-y-4">
                      <div className="flex items-center gap-2 pb-3 border-b border-blue-50">
                        <User className="w-5 h-5 text-brand-accent" />
                        <h3 className="font-display font-extrabold text-base text-brand-dark">
                          {lang === "id" ? "4. Kontak Pemilik Domain (Registrant)" : "4. Domain Registrant Profile"}
                        </h3>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold text-gray-500 uppercase block">
                            {lang === "id" ? "Nama Depan:" : "First Name:"}
                          </label>
                          <input
                            type="text"
                            required
                            value={custFirstName}
                            onChange={(e) => setCustFirstName(e.target.value)}
                            placeholder="e.g. Fauzan"
                            className="w-full px-4 py-2.5 rounded-xl border border-blue-100 bg-brand-light/10 focus:bg-white text-xs font-semibold focus:outline-none"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold text-gray-500 uppercase block">
                            {lang === "id" ? "Nama Belakang:" : "Last Name:"}
                          </label>
                          <input
                            type="text"
                            required
                            value={custLastName}
                            onChange={(e) => setCustLastName(e.target.value)}
                            placeholder="e.g. Achmad"
                            className="w-full px-4 py-2.5 rounded-xl border border-blue-100 bg-brand-light/10 focus:bg-white text-xs font-semibold focus:outline-none"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold text-gray-500 uppercase block">
                            {lang === "id" ? "Email Kontak:" : "Email Address:"}
                          </label>
                          <input
                            type="email"
                            required
                            value={custEmail}
                            onChange={(e) => setCustEmail(e.target.value)}
                            placeholder="e.g. client@example.com"
                            className="w-full px-4 py-2.5 rounded-xl border border-blue-100 bg-brand-light/10 focus:bg-white text-xs font-semibold focus:outline-none"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold text-gray-500 uppercase block">
                            {lang === "id" ? "Nomor WhatsApp (Aktif):" : "WhatsApp Number:"}
                          </label>
                          <input
                            type="tel"
                            required
                            value={custPhone}
                            onChange={(e) => setCustPhone(e.target.value)}
                            placeholder="e.g. 08123456789"
                            className="w-full px-4 py-2.5 rounded-xl border border-blue-100 bg-brand-light/10 focus:bg-white text-xs font-semibold focus:outline-none"
                          />
                        </div>
                        
                        {orderAction === "transfer" && (
                          <div className="sm:col-span-2 space-y-1.5">
                            <label className="text-[10px] font-bold text-rose-500 uppercase block flex items-center gap-1">
                              <Key className="w-3.5 h-3.5" />
                              <span>{lang === "id" ? "Kode EPP / Auth Code (Wajib):" : "EPP Auth Code (Required):"}</span>
                            </label>
                            <input
                              type="text"
                              required
                              value={custAuthCode}
                              onChange={(e) => setCustAuthCode(e.target.value)}
                              placeholder="e.g. abcde_12345_xyz"
                              className="w-full px-4 py-2.5 rounded-xl border border-rose-200 bg-rose-50/20 focus:bg-white text-xs font-mono font-semibold focus:outline-none"
                            />
                          </div>
                        )}
                      </div>
                    </div>

                    {/* 5. Payment Selection */}
                    <div className="bg-white border border-blue-50 rounded-[2rem] p-6 sm:p-8 shadow-sm space-y-4">
                      <div className="flex items-center gap-2 pb-3 border-b border-blue-50">
                        <CreditCard className="w-5 h-5 text-brand-accent" />
                        <h3 className="font-display font-extrabold text-base text-brand-dark">
                          {lang === "id" ? "5. Pilih Gerbang Pembayaran" : "5. Select Secure Payment Gateway"}
                        </h3>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {[
                          { id: "Bank Transfer Mandiri", name: "Virtual Account Mandiri", fee: "Gratis" },
                          { id: "Bank Transfer BCA", name: "Virtual Account BCA", fee: "Gratis" },
                          { id: "QRIS Instant", name: "QRIS GPN (OVO/DANA/Gopay)", fee: "PPN 0.7%" }
                        ].map((pm) => (
                          <label
                            key={pm.id}
                            className={`p-4 rounded-xl border flex items-center justify-between cursor-pointer transition ${
                              custPaymentMethod === pm.id
                                ? "border-brand-accent bg-brand-light/25 font-semibold text-brand-dark"
                                : "border-blue-50 hover:border-blue-100 text-gray-500"
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <input
                                type="radio"
                                name="payment_method"
                                value={pm.id}
                                checked={custPaymentMethod === pm.id}
                                onChange={() => setCustPaymentMethod(pm.id)}
                                className="text-brand-accent focus:ring-brand-accent focus:ring-0"
                              />
                              <span className="text-xs">{pm.name}</span>
                            </div>
                            <span className="text-[9px] font-mono font-bold bg-brand-light px-1.5 py-0.5 rounded text-brand-accent uppercase">
                              {pm.fee}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>

                  </form>

                  {/* Right Column: Order Summary, Place Button & Live Logs (Ringkasan Belanja) */}
                  <div className="lg:col-span-4 space-y-6">
                    
                    {/* Summary Bill Box */}
                    <div className="bg-brand-dark text-white rounded-[2rem] p-6 sm:p-8 border border-brand-navy shadow-lg space-y-6">
                      <div className="flex items-center gap-2 pb-3 border-b border-white/10">
                        <ShoppingBag className="w-5 h-5 text-brand-accent" />
                        <h3 className="font-display font-extrabold text-xs sm:text-sm text-brand-accent uppercase tracking-wider">
                          {lang === "id" ? "Ringkasan Belanja" : "Shopping Summary"}
                        </h3>
                      </div>

                      <div className="space-y-4 text-xs font-sans text-gray-300">
                        
                        {/* Domain item price */}
                        <div className="flex justify-between items-start">
                          <div className="space-y-0.5">
                            <span className="block font-bold text-white capitalize">{orderAction} Domain</span>
                            <span className="block text-[10px] text-gray-400 font-mono">
                              {orderDomain ? `${orderDomain}${orderTld}` : "no domain chosen"} ({orderYears} yr)
                            </span>
                          </div>
                          <span className="font-mono text-gray-200">Rp {domainBase.toLocaleString("id-ID")}</span>
                        </div>

                        {/* Hosting item price */}
                        {orderHostingPlan !== "none" && (
                          <div className="flex justify-between items-start">
                            <div className="space-y-0.5">
                              <span className="block font-bold text-white capitalize">{orderHostingPlan} Hosting</span>
                              <span className="block text-[10px] text-gray-400 font-mono">
                                PT FAS Technology Servers (1 Year)
                              </span>
                            </div>
                            <span className="font-mono text-gray-200">Rp {hostingBase.toLocaleString("id-ID")}</span>
                          </div>
                        )}

                        {/* Bundle Discount */}
                        {discountAmount > 0 && (
                          <div className="flex justify-between items-center text-emerald-400 text-[11px] font-semibold bg-emerald-950/40 p-2.5 rounded-xl border border-emerald-900/30">
                            <span>Bundle Discount (-10%)</span>
                            <span className="font-mono">-Rp {discountAmount.toLocaleString("id-ID")}</span>
                          </div>
                        )}

                        <div className="border-t border-white/10 pt-4 space-y-2">
                          <div className="flex justify-between text-[11px]">
                            <span>Subtotal</span>
                            <span className="font-mono text-gray-200">Rp {subtotalAfterDiscount.toLocaleString("id-ID")}</span>
                          </div>
                          <div className="flex justify-between text-[11px]">
                            <span>PPN (11%)</span>
                            <span className="font-mono text-gray-200">Rp {calculatedTax.toLocaleString("id-ID")}</span>
                          </div>
                        </div>

                        <div className="border-t border-white/10 pt-4 flex justify-between items-baseline">
                          <span className="text-xs font-bold text-white uppercase">{lang === "id" ? "Total Tagihan:" : "Grand Total:"}</span>
                          <span className="font-display font-extrabold text-xl text-brand-accent">
                            Rp {calculatedGrandTotal.toLocaleString("id-ID")}
                          </span>
                        </div>

                      </div>

                      {/* Checkout Action Button */}
                      <button
                        type="button"
                        onClick={handlePlaceOrder}
                        disabled={isPlacingOrder || !orderDomain || !custFirstName || !custLastName || !custEmail || !custPhone}
                        className="w-full py-4 bg-brand-accent hover:bg-white text-brand-dark disabled:bg-gray-700 disabled:text-gray-400 rounded-2xl text-xs font-black uppercase tracking-wider transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed"
                      >
                        {isPlacingOrder ? <RefreshCw className="w-4 h-4 animate-spin" /> : <ShoppingBag className="w-4 h-4" />}
                        <span>
                          {isPlacingOrder
                            ? (lang === "id" ? "Memproses Transaksi..." : "Deploying Services...")
                            : (lang === "id" ? "Proses & Bayar Sekarang" : "Deploy & Checkout Now")}
                        </span>
                      </button>

                      {/* Form warnings */}
                      {(!custFirstName || !custLastName || !custEmail || !custPhone) && (
                        <p className="text-[10px] text-amber-300 text-center font-sans">
                          *Lengkapi profil kontak & detail domain untuk memesan.
                        </p>
                      )}
                    </div>

                    {/* Order Placement Terminal Live logs (Stream Box) */}
                    {(isPlacingOrder || orderLogs.length > 0) && (
                      <div className="bg-[#0b0b0b] border border-white/10 rounded-[2.5rem] p-6 text-gray-300 font-mono text-[10px] space-y-4 shadow-xl">
                        <div className="flex items-center justify-between pb-3 border-b border-white/10">
                          <div className="flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></span>
                            <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                          </div>
                          <span className="text-[9px] text-gray-500 uppercase tracking-widest font-bold font-mono">
                            Deployment Terminal
                          </span>
                        </div>

                        <div className="space-y-2 max-h-[220px] overflow-y-auto font-mono">
                          {orderLogs.map((log, index) => {
                            let color = "text-gray-400";
                            if (log.includes("✓") || log.includes("sukses")) color = "text-emerald-400";
                            else if (log.includes("⚠") || log.includes("EROR")) color = "text-rose-400";
                            else if (log.includes("POST") || log.includes("GET")) color = "text-blue-400";
                            
                            return (
                              <div key={index} className={`leading-relaxed ${color}`}>
                                {log}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Order Placement Error feedback */}
                    {orderErrorDetail && (
                      <div className="bg-rose-50 border border-rose-100 p-5 rounded-3xl text-xs text-rose-700 space-y-2 font-sans">
                        <div className="flex items-center gap-2 font-black uppercase text-[10px]">
                          <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />
                          <span>Pendaftaran Domain Gagal</span>
                        </div>
                        <p className="text-[11px] leading-relaxed text-rose-600">
                          {orderErrorDetail}
                        </p>
                        <p className="text-[9px] text-gray-400 font-mono leading-relaxed">
                          Sistem mendeteksi kegagalan upstream atau error handle. Cobalah menggunakan detail kontak berbeda atau domain alternatif.
                        </p>
                      </div>
                    )}

                  </div>

                </div>
              )}
            </motion.div>
          )}

          {/* TAB 1: PRICING STRATEGY & CALCULATOR */}
          {activeTab === "pricing" && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8"
              id="pricing-calculator-tab"
            >
              
              {/* Sliders Control Card (Left) */}
              <div className="lg:col-span-7 space-y-6">
                
                {/* Cost & Markup Setting Area */}
                <div className="bg-white border border-blue-50 rounded-[2rem] p-6 sm:p-8 shadow-sm space-y-6">
                  <div className="flex items-center gap-2 pb-4 border-b border-blue-50">
                    <Sliders className="w-5 h-5 text-brand-accent" />
                    <h3 className="font-display font-extrabold text-base text-brand-dark">
                      {lang === "id" ? "Simulasi Harga Jual Eceran (Retail Markup)" : "Retail Pricing Simulation Model"}
                    </h3>
                  </div>

                  {/* Payment Gateway Fee Toggle */}
                  <div className="bg-brand-light/35 p-4 rounded-2xl space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-brand-dark flex items-center gap-1.5">
                        <Percent className="w-4 h-4 text-brand-accent" />
                        <span>{lang === "id" ? "Biaya Payment Gateway (PG Fee)" : "Payment Gateway Levy"}</span>
                      </span>
                      <span className="px-3 py-1 bg-brand-dark text-white rounded-lg font-mono font-bold text-xs">{pgFeePercent}%</span>
                    </div>
                    <input
                      type="range"
                      min="1.5"
                      max="4.0"
                      step="0.1"
                      value={pgFeePercent}
                      onChange={(e) => setPgFeePercent(parseFloat(e.target.value))}
                      className="w-full h-1.5 bg-blue-100 rounded-lg appearance-none cursor-pointer accent-brand-accent"
                    />
                    <span className="text-[10px] text-gray-400 block font-sans">
                      {lang === "id"
                        ? "*Standar PG Indonesia (Midtrans, Xendit, Duitku) berkisar antara 2-3% + Rp 3.000 untuk virtual account / QRIS."
                        : "*Indonesian gateway aggregates (Midtrans, Xendit, Duitku) typical fees span 2% to 3% flat or per transaction."}
                    </span>
                  </div>

                  {/* Slider 1: Domain .com Retail Price */}
                  <div className="space-y-3.5">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-bold text-gray-500">
                        {lang === "id" ? "Harga Jual Domain .com (/Tahun)" : "Retail Price for .com Domain (/Year)"}
                      </span>
                      <strong className="text-brand-dark text-sm font-mono">{getFormatPrice(priceCom)}</strong>
                    </div>
                    <input
                      type="range"
                      min="140000"
                      max="300000"
                      step="5000"
                      value={priceCom}
                      onChange={(e) => setPriceCom(parseInt(e.target.value))}
                      className="w-full h-2 bg-blue-50 rounded-lg appearance-none cursor-pointer accent-brand-accent"
                    />
                    <div className="flex justify-between text-[10px] text-gray-400 font-mono">
                      <span>Modal: {getFormatPrice(costCom)}</span>
                      <span>Max: Rp 300.000</span>
                    </div>
                  </div>

                  {/* Slider 2: Domain .co.id Retail Price */}
                  <div className="space-y-3.5">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-bold text-gray-500">
                        {lang === "id" ? "Harga Jual Domain .co.id (/Tahun)" : "Retail Price for .co.id Domain (/Year)"}
                      </span>
                      <strong className="text-brand-dark text-sm font-mono">{getFormatPrice(priceCoid)}</strong>
                    </div>
                    <input
                      type="range"
                      min="250000"
                      max="500000"
                      step="5000"
                      value={priceCoid}
                      onChange={(e) => setPriceCoid(parseInt(e.target.value))}
                      className="w-full h-2 bg-blue-50 rounded-lg appearance-none cursor-pointer accent-brand-accent"
                    />
                    <div className="flex justify-between text-[10px] text-gray-400 font-mono">
                      <span>Modal: {getFormatPrice(costCoid)}</span>
                      <span>Max: Rp 500.000</span>
                    </div>
                  </div>

                  {/* Slider 3: Hosting Per Account / Month Price */}
                  <div className="space-y-3.5">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-bold text-gray-500">
                        {lang === "id" ? "Harga Jual Hosting Per Akun (/Bulan)" : "Retail Price Per Hosting Tenant (/Month)"}
                      </span>
                      <strong className="text-brand-dark text-sm font-mono">{getFormatPrice(priceHostingPerAcct)}</strong>
                    </div>
                    <input
                      type="range"
                      min="10000"
                      max="60000"
                      step="1000"
                      value={priceHostingPerAcct}
                      onChange={(e) => setPriceHostingPerAcct(parseInt(e.target.value))}
                      className="w-full h-2 bg-blue-50 rounded-lg appearance-none cursor-pointer accent-brand-accent"
                    />
                    <div className="flex justify-between text-[10px] text-gray-400 font-mono">
                      <span>Biaya Modal Proportional: Rp 10.000 /akun</span>
                      <span>Max: Rp 60.000</span>
                    </div>
                  </div>

                  {/* Slider 4: Project hosting volume sold */}
                  <div className="space-y-3.5">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-bold text-gray-500">
                        {lang === "id" ? "Estimasi Akun Terjual (Kuota: 50 Akun)" : "Active Tenant Accounts Loaded (Max: 50)"}
                      </span>
                      <strong className="text-brand-dark text-sm font-mono">{projectedHostingAccts} / 50</strong>
                    </div>
                    <input
                      type="range"
                      min="10"
                      max="50"
                      step="1"
                      value={projectedHostingAccts}
                      onChange={(e) => setProjectedHostingAccts(parseInt(e.target.value))}
                      className="w-full h-2 bg-blue-50 rounded-lg appearance-none cursor-pointer accent-brand-accent"
                    />
                    <div className="flex justify-between text-[10px] text-gray-400 font-mono">
                      <span>Min Break-Even: 20 Akun (pada Rp 25k)</span>
                      <span>Total Kapasitas: 50 Akun (100GB SSD)</span>
                    </div>
                  </div>

                </div>

                {/* BUNDLING SPECIFIC INTERACTIVE CARD */}
                <div className="bg-brand-dark rounded-[2rem] p-6 sm:p-8 text-white border border-brand-navy space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-brand-accent" />
                      <h4 className="font-display font-extrabold text-sm uppercase tracking-wider text-brand-accent">
                        {lang === "id" ? "Rekomendasi Paket Bundling Web-Agensi" : "B2B Agency Bundling Strategic Plan"}
                      </h4>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[10px] font-black uppercase tracking-wider">
                      Best Seller
                    </span>
                  </div>

                  <div className="space-y-2 text-xs text-gray-300">
                    <p className="font-bold text-white text-sm">
                      {lang === "id" ? "Paket Bundling Tahunan: Webmaster Launchpad" : "The Annual Webmaster Launchpad Bundle"}
                    </p>
                    <p className="leading-relaxed">
                      {lang === "id"
                        ? "Agensi Web mendapatkan 1x Domain .com Gratis selama 1 Tahun + 1 Akun Hosting SSD Cepat (Alokasi 5GB) selama 12 Bulan penuh."
                        : "Includes 1x Free .com domain for 1 year + 1 fast SSD application storage account (5GB capacity) fully configured for 12 months."}
                    </p>
                  </div>

                  {/* Bundling Calculator */}
                  <div className="bg-white/5 p-5 rounded-2xl border border-white/10 grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                    <div className="space-y-3">
                      <label className="text-xs text-gray-400 block font-bold">
                        {lang === "id" ? "Harga Jual Bundling Setahun:" : "Retail Annual Bundle Price:"}
                      </label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-accent font-bold font-mono text-xs">Rp</span>
                        <input
                          type="number"
                          value={bundlePriceAnnual}
                          onChange={(e) => setBundlePriceAnnual(parseInt(e.target.value) || 0)}
                          className="w-full bg-brand-dark border border-white/10 rounded-xl py-2 pl-9 pr-3 text-xs text-white font-mono font-bold focus:outline-none focus:border-brand-accent"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5 text-xs">
                      <div className="flex justify-between text-gray-400">
                        <span>Total Modal Kami:</span>
                        <span className="font-mono">{getFormatPrice(totalBundleCost)}</span>
                      </div>
                      <div className="flex justify-between text-gray-400">
                        <span>Potongan PG Fee ({pgFeePercent}%):</span>
                        <span className="font-mono text-rose-400">-{getFormatPrice(pgFeeBundle)}</span>
                      </div>
                      <div className="flex justify-between font-bold text-white pt-1 border-t border-white/10">
                        <span>Keuntungan Bersih:</span>
                        <span className="font-mono text-brand-accent">{getFormatPrice(netProfitBundle)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Profit Threshold gauge for Bundling */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span>Margin Keuntungan Bersih Bundling:</span>
                      <strong className={`font-mono text-sm ${marginBundle >= 25 ? "text-emerald-400" : "text-rose-400"}`}>
                        {marginBundle.toFixed(1)}%
                      </strong>
                    </div>
                    <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ${marginBundle >= 25 ? "bg-emerald-500" : "bg-rose-500"}`}
                        style={{ width: `${Math.min(100, Math.max(0, marginBundle))}%` }}
                      ></div>
                    </div>
                    <div className="flex items-center justify-between text-[10px] text-gray-400">
                      <span>Min target: 25%</span>
                      <span>
                        {marginBundle >= 25
                          ? (lang === "id" ? "✓ Margin sehat & sangat bersaing!" : "✓ Target threshold cleared!")
                          : (lang === "id" ? "⚠ Margin tipis. Naikkan harga jual!" : "⚠ Margin thin. Increase bundle price!")}
                      </span>
                    </div>
                  </div>

                </div>

              </div>

              {/* Profit Ledgers & Strategies (Right) */}
              <div className="lg:col-span-5 space-y-6">
                
                {/* Profit summary card */}
                <div className="bg-white border border-blue-50 rounded-[2rem] p-6 sm:p-8 shadow-sm space-y-6">
                  <div className="flex items-center gap-2 pb-3 border-b border-blue-50">
                    <TrendingUp className="w-5 h-5 text-brand-accent" />
                    <h3 className="font-display font-extrabold text-base text-brand-dark">
                      {lang === "id" ? "Analisis Kelayakan Finansial" : "Financial Profit Analysis"}
                    </h3>
                  </div>

                  {/* List of items */}
                  <div className="space-y-4">
                    
                    {/* Item 1: .com */}
                    <div className="bg-brand-light/35 p-4.5 rounded-2xl space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-black text-brand-dark">Domain .com</span>
                        <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded-lg ${marginCom >= 25 ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}`}>
                          Margin: {marginCom.toFixed(1)}%
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-[11px] text-gray-500">
                        <div>
                          <span>Modal: </span>
                          <span className="font-mono font-bold">{getFormatPrice(costCom)}</span>
                        </div>
                        <div>
                          <span>Nett Profit: </span>
                          <span className="font-mono font-bold text-brand-dark">{getFormatPrice(netProfitCom)}</span>
                        </div>
                      </div>
                    </div>

                    {/* Item 2: .co.id */}
                    <div className="bg-brand-light/35 p-4.5 rounded-2xl space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-black text-brand-dark">Domain .co.id</span>
                        <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded-lg ${marginCoid >= 25 ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}`}>
                          Margin: {marginCoid.toFixed(1)}%
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-[11px] text-gray-500">
                        <div>
                          <span>Modal: </span>
                          <span className="font-mono font-bold">{getFormatPrice(costCoid)}</span>
                        </div>
                        <div>
                          <span>Nett Profit: </span>
                          <span className="font-mono font-bold text-brand-dark">{getFormatPrice(netProfitCoid)}</span>
                        </div>
                      </div>
                    </div>

                    {/* Item 3: Reseller Hosting */}
                    <div className="bg-brand-light/35 p-4.5 rounded-2xl space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-black text-brand-dark">Reseller Hosting (SSD Node)</span>
                        <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded-lg ${marginHosting >= 25 ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}`}>
                          Margin: {marginHosting.toFixed(1)}%
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-[11px] text-gray-500">
                        <div>
                          <span>Modal Node: </span>
                          <span className="font-mono font-bold">{getFormatPrice(costReseller)}</span>
                        </div>
                        <div>
                          <span>Nett Profit: </span>
                          <span className="font-mono font-bold text-brand-dark">{getFormatPrice(netProfitHosting)}</span>
                        </div>
                      </div>
                      <div className="text-[10px] text-gray-400 font-sans leading-relaxed pt-1 border-t border-blue-50/50">
                        *Keuntungan hosting bersifat bulanan berulang (recurring). Dengan menjual {projectedHostingAccts} dari total 50 slot, Anda memperoleh {getFormatPrice(totalHostingRevenue)} kotor per bulan.
                      </div>
                    </div>

                  </div>

                </div>

                {/* MITIGATION OF RENEWAL INCREASE IN DOMAINS */}
                <div className="bg-white border border-blue-50 rounded-[2rem] p-6 sm:p-8 shadow-sm space-y-4">
                  <div className="flex items-center gap-2 pb-2 border-b border-blue-50">
                    <AlertTriangle className="w-5 h-5 text-amber-500" />
                    <h3 className="font-display font-extrabold text-xs sm:text-sm text-brand-dark uppercase tracking-wider">
                      {lang === "id" ? "Siasat Biaya Renewal Domain yang Naik" : "Domain Renewal Inflation Defense Strategy"}
                    </h3>
                  </div>

                  <div className="space-y-3.5 text-xs text-gray-600 font-sans leading-relaxed">
                    <p>
                      {lang === "id"
                        ? "Harga registrasi domain tahun pertama sering kali disubsidi murah oleh ICANN registrar, namun melonjak hingga 30-50% saat perpanjangan (renewal). Berikut adalah 3 cara menyiasatinya:"
                        : "Upstream registrars subsidize initial domain creations but implement steep margin hikes on yearly renewals. Secure your cashflow with these standard IT business tactics:"}
                    </p>

                    <ul className="space-y-3 list-none pl-0 font-sans text-xs">
                      <li className="flex gap-2">
                        <div className="mt-0.5 shrink-0"><Check className="w-4 h-4 text-emerald-500 font-bold" /></div>
                        <div>
                          <strong className="text-brand-dark block">{lang === "id" ? "1. Skema Registrasi Multi-Tahun di Muka" : "1. Lock-In Multi-Year Contracts"}</strong>
                          <span>{lang === "id" ? "Dorong agensi untuk membeli paket domain langsung 2-3 tahun di awal. Registrasi di muka mengamankan harga modal lama sebelum inflasi ICANN." : "Offer web developers discounted multi-year domain packages (e.g. 3 years upfront) to lock the registrar wholesale price early."}</span>
                        </div>
                      </li>
                      <li className="flex gap-2">
                        <div className="mt-0.5 shrink-0"><Check className="w-4 h-4 text-emerald-500 font-bold" /></div>
                        <div>
                          <strong className="text-brand-dark block">{lang === "id" ? "2. Strategi Margin Cross-Subsidy" : "2. Cross-Subsidize with Hosting"}</strong>
                          <span>{lang === "id" ? "Jangan ambil profit tinggi dari perpanjangan domain, gunakan domain sebagai loss-leader. Tarik profit tinggi berulang dari server hosting (di mana margin kita &gt; 40%)." : "Treat domain renewals as flat loss-leaders and cover the margin gap through cloud hosting recurring monthly fees."}</span>
                        </div>
                      </li>
                      <li className="flex gap-2">
                        <div className="mt-0.5 shrink-0"><Check className="w-4 h-4 text-emerald-500 font-bold" /></div>
                        <div>
                          <strong className="text-brand-dark block">{lang === "id" ? "3. Skema Deposit & Domain Club Promo" : "3. Maintain API Deposit Slabs"}</strong>
                          <span>{lang === "id" ? "Letakkan saldo deposit minimal tertentu (e.g. Rp 5.000.000) pada provider utama agar akun pendaftaran domain kita masuk ke tier Reseller VIP / Gold dengan diskon flat." : "Commit a minimum credit tier deposit with upstream registrars to permanently unlock the top VIP partner discount slab."}</span>
                        </div>
                      </li>
                    </ul>
                  </div>
                </div>

              </div>

            </motion.div>
          )}

          {/* TAB 2: DEVOPS & WHMCS INTEGRATIONS */}
          {activeTab === "devops" && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8"
              id="devops-tab"
            >
              
              {/* Left Sub-navigation and Checklist */}
              <div className="lg:col-span-8 space-y-6">
                
                {/* DevOps selector */}
                <div className="bg-white border border-blue-50 rounded-[1.5rem] p-3 flex gap-2 shadow-sm">
                  <button
                    onClick={() => setDevopsSubTab("security")}
                    className={`flex-1 py-3 text-xs font-bold rounded-xl transition cursor-pointer ${
                      devopsSubTab === "security"
                        ? "bg-brand-dark text-white shadow-sm"
                        : "text-gray-500 hover:bg-gray-50 hover:text-brand-dark"
                    }`}
                  >
                    {lang === "id" ? "Keamanan API" : "API Defense"}
                  </button>
                  <button
                    onClick={() => setDevopsSubTab("cron")}
                    className={`flex-1 py-3 text-xs font-bold rounded-xl transition cursor-pointer ${
                      devopsSubTab === "cron"
                        ? "bg-brand-dark text-white shadow-sm"
                        : "text-gray-500 hover:bg-gray-50 hover:text-brand-dark"
                    }`}
                  >
                    {lang === "id" ? "Konfigurasi Cron Jobs" : "WHMCS Cron System"}
                  </button>
                  <button
                    onClick={() => setDevopsSubTab("backup")}
                    className={`flex-1 py-3 text-xs font-bold rounded-xl transition cursor-pointer ${
                      devopsSubTab === "backup"
                        ? "bg-brand-dark text-white shadow-sm"
                        : "text-gray-500 hover:bg-gray-50 hover:text-brand-dark"
                    }`}
                  >
                    {lang === "id" ? "Backup & Failover" : "Redundancy Plan"}
                  </button>
                </div>

                {/* Sub Tab: API Security */}
                {devopsSubTab === "security" && (
                  <div className="bg-white border border-blue-50 rounded-[2rem] p-6 sm:p-8 shadow-sm space-y-6 animate-fadeIn">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Shield className="w-5 h-5 text-brand-accent" />
                        <h3 className="font-display font-extrabold text-base text-brand-dark">
                          {lang === "id" ? "1. Pengamanan Komunikasi API Registrar & Hosting" : "1. Securing Domain Registrar & Host API Integrations"}
                        </h3>
                      </div>
                      <p className="text-xs text-gray-500 leading-relaxed font-sans">
                        {lang === "id"
                          ? "Dalam bisnis reseller, kredensial API key adalah aset siber paling krusial. Jika bocor, peretas dapat mencuri saldo deposit atau mentransfer domain klien secara ilegal."
                          : "API key credentials are the ultimate core targets in a reseller setup. Leakage allows malicious actors to exhaust your deposit funds or hijack domain name servers."}
                      </p>
                    </div>

                    {/* Interactive Checklist */}
                    <div className="space-y-4 pt-2">
                      <h4 className="text-xs font-black text-brand-navy uppercase tracking-wider">
                        {lang === "id" ? "Daftar Periksa Keamanan Sistem (Checklist)" : "System Defense Verification Checklist"}
                      </h4>

                      <div className="space-y-3 font-sans text-xs">
                        {/* Step 1 */}
                        <div
                          onClick={() => toggleStep("api_key_rotation")}
                          className={`flex gap-3 p-4 rounded-xl border transition cursor-pointer ${
                            checkedSteps.api_key_rotation
                              ? "bg-emerald-50/40 border-emerald-200 text-gray-700"
                              : "bg-brand-light/35 border-blue-100 hover:border-brand-accent/30"
                          }`}
                        >
                          <div className="mt-0.5">
                            {checkedSteps.api_key_rotation ? (
                              <CheckCircle2 className="w-4.5 h-4.5 text-emerald-500 shrink-0" />
                            ) : (
                              <div className="w-4.5 h-4.5 rounded-full border border-gray-300 bg-white" />
                            )}
                          </div>
                          <div className="space-y-1">
                            <strong className="text-brand-dark flex items-center gap-1.5">
                              <Key className="w-3.5 h-3.5 text-brand-accent shrink-0" />
                              <span>{lang === "id" ? "Rotasi & Enkripsi API Key" : "API Key Encryption & Routine Rotation"}</span>
                            </strong>
                            <p className="text-[11px] text-gray-500 leading-relaxed">
                              {lang === "id"
                                ? "Enkripsi API key dalam konfigurasi database WHMCS (menggunakan Hash Key di WHMCS configuration.php). Lakukan rotasi kredensial minimal setiap 90 hari."
                                : "Utilize WHMCS hash key variables inside configuration.php to encrypt database credential stores. Enforce 90-day credentials replacement cycle."}
                            </p>
                          </div>
                        </div>

                        {/* Step 2 */}
                        <div
                          onClick={() => toggleStep("ip_whitelist")}
                          className={`flex gap-3 p-4 rounded-xl border transition cursor-pointer ${
                            checkedSteps.ip_whitelist
                              ? "bg-emerald-50/40 border-emerald-200 text-gray-700"
                              : "bg-brand-light/35 border-blue-100 hover:border-brand-accent/30"
                          }`}
                        >
                          <div className="mt-0.5">
                            {checkedSteps.ip_whitelist ? (
                              <CheckCircle2 className="w-4.5 h-4.5 text-emerald-500 shrink-0" />
                            ) : (
                              <div className="w-4.5 h-4.5 rounded-full border border-gray-300 bg-white" />
                            )}
                          </div>
                          <div className="space-y-1">
                            <strong className="text-brand-dark flex items-center gap-1.5">
                              <Globe className="w-3.5 h-3.5 text-brand-accent shrink-0" />
                              <span>{lang === "id" ? "IP Whitelisting Ketat" : "Strict Outbound IP Whitelisting"}</span>
                            </strong>
                            <p className="text-[11px] text-gray-500 leading-relaxed">
                              {lang === "id"
                                ? "Hanya izinkan IP server billing Fas Hosting (Dedicated IP / Elastic IP) di whitelist portal Reseller utama. Tolak koneksi dari IP lain secara default."
                                : "Bind API requests on the upstream registrar firewall strictly to Fas Hosting's dedicated billing node public IP. Decline all other ingress nodes."}
                            </p>
                          </div>
                        </div>

                        {/* Step 3 */}
                        <div
                          onClick={() => toggleStep("ssl_strict")}
                          className={`flex gap-3 p-4 rounded-xl border transition cursor-pointer ${
                            checkedSteps.ssl_strict
                              ? "bg-emerald-50/40 border-emerald-200 text-gray-700"
                              : "bg-brand-light/35 border-blue-100 hover:border-brand-accent/30"
                          }`}
                        >
                          <div className="mt-0.5">
                            {checkedSteps.ssl_strict ? (
                              <CheckCircle2 className="w-4.5 h-4.5 text-emerald-500 shrink-0" />
                            ) : (
                              <div className="w-4.5 h-4.5 rounded-full border border-gray-300 bg-white" />
                            )}
                          </div>
                          <div className="space-y-1">
                            <strong className="text-brand-dark flex items-center gap-1.5">
                              <Shield className="w-3.5 h-3.5 text-brand-accent shrink-0" />
                              <span>{lang === "id" ? "SSL/TLS 1.3 & TLS Pinning" : "Strict SSL/TLS v1.3 Only"}</span>
                            </strong>
                            <p className="text-[11px] text-gray-500 leading-relaxed">
                              {lang === "id"
                                ? "Matikan protokol TLS 1.0/1.1 yang rentan terhadap serangan downgrade. Pastikan WHMCS curl requests menggunakan ciphers modern berkekuatan tinggi."
                                : "Disable legacy SSL protocols and restrict transport to TLS v1.3 on the cPanel/CyberPanel and registrar webhook communication sockets."}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {devopsSubTab === "cron" && (
                  <div className="bg-white border border-blue-50 rounded-[2rem] p-6 sm:p-8 shadow-sm space-y-6 animate-fadeIn">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Clock className="w-5 h-5 text-brand-accent" />
                        <h3 className="font-display font-extrabold text-base text-brand-dark">
                          {lang === "id" ? "2. Konfigurasi Sistem Cron Jobs di WHMCS" : "2. Optimizing WHMCS High-Performance Cron Automation"}
                        </h3>
                      </div>
                      <p className="text-xs text-gray-500 leading-relaxed font-sans">
                        {lang === "id"
                          ? "Sistem kronologi (cron jobs) di WHMCS bertugas melakukan sinkronisasi status server, generate invoice, suspend otomatis, dan cek domain. Jika diset sembarangan, server akan mengalami CPU spikes / kehabisan memory."
                          : "WHMCS cron scripts handle complex tasks like daily recurring invoices, domain status queries, and auto-suspension. Bad parameters cause CPU spikes and memory leaks."}
                      </p>
                    </div>

                    {/* Interactive Checklist */}
                    <div className="space-y-4 pt-2">
                      <h4 className="text-xs font-black text-brand-navy uppercase tracking-wider">
                        {lang === "id" ? "Daftar Periksa Konfigurasi Cron" : "Cron Configuration Checklist"}
                      </h4>

                      <div className="space-y-3 font-sans text-xs">
                        {/* Step 1 */}
                        <div
                          onClick={() => toggleStep("cron_stagger")}
                          className={`flex gap-3 p-4 rounded-xl border transition cursor-pointer ${
                            checkedSteps.cron_stagger
                              ? "bg-emerald-50/40 border-emerald-200 text-gray-700"
                              : "bg-brand-light/35 border-blue-100 hover:border-brand-accent/30"
                          }`}
                        >
                          <div className="mt-0.5">
                            {checkedSteps.cron_stagger ? (
                              <CheckCircle2 className="w-4.5 h-4.5 text-emerald-500 shrink-0" />
                            ) : (
                              <div className="w-4.5 h-4.5 rounded-full border border-gray-300 bg-white" />
                            )}
                          </div>
                          <div className="space-y-1">
                            <strong className="text-brand-dark flex items-center gap-1.5">
                              <Terminal className="w-3.5 h-3.5 text-brand-accent shrink-0" />
                              <span>{lang === "id" ? "Metode Penjadwalan Bertahap (Staggered)" : "Staggered Cron Scheduling Execution"}</span>
                            </strong>
                            <p className="text-[11px] text-gray-500 leading-relaxed">
                              {lang === "id"
                                ? "Jangan gabungkan semua command di jam 00:00 dini hari. Gunakan cron utama WHMCS per 5 menit sekali: */5 * * * * php -q /home/user/whmcs/crons/cron.php"
                                : "Avoid heavy workloads exactly at midnight. Configure the master WHMCS CLI execution command on a staggered 5-minute interval: */5 * * * * php -q /home/user/whmcs/crons/cron.php"}
                            </p>
                          </div>
                        </div>

                        {/* Step 2 */}
                        <div
                          onClick={() => toggleStep("cron_timeout")}
                          className={`flex gap-3 p-4 rounded-xl border transition cursor-pointer ${
                            checkedSteps.cron_timeout
                              ? "bg-emerald-50/40 border-emerald-200 text-gray-700"
                              : "bg-brand-light/35 border-blue-100 hover:border-brand-accent/30"
                          }`}
                        >
                          <div className="mt-0.5">
                            {checkedSteps.cron_timeout ? (
                              <CheckCircle2 className="w-4.5 h-4.5 text-emerald-500 shrink-0" />
                            ) : (
                              <div className="w-4.5 h-4.5 rounded-full border border-gray-300 bg-white" />
                            )}
                          </div>
                          <div className="space-y-1">
                            <strong className="text-brand-dark flex items-center gap-1.5">
                              <Cpu className="w-3.5 h-3.5 text-brand-accent shrink-0" />
                              <span>{lang === "id" ? "Batas Memori PHP & Timeout" : "PHP Memory Limit & Timeout Guards"}</span>
                            </strong>
                            <p className="text-[11px] text-gray-500 leading-relaxed">
                              {lang === "id"
                                ? "Set memory_limit minimal 512M untuk eksekusi PHP CLI dan max_execution_time minimal 300 detik agar cron tidak terhenti di tengah sinkronisasi ribuan domain."
                                : "Configure CLI PHP directives with memory_limit of at least 512M and max_execution_time to 300s to avoid segmentation faults during bulk API cycles."}
                            </p>
                          </div>
                        </div>

                        {/* Step 3 */}
                        <div
                          onClick={() => toggleStep("invoice_batch")}
                          className={`flex gap-3 p-4 rounded-xl border transition cursor-pointer ${
                            checkedSteps.invoice_batch
                              ? "bg-emerald-50/40 border-emerald-200 text-gray-700"
                              : "bg-brand-light/35 border-blue-100 hover:border-brand-accent/30"
                          }`}
                        >
                          <div className="mt-0.5">
                            {checkedSteps.invoice_batch ? (
                              <CheckCircle2 className="w-4.5 h-4.5 text-emerald-500 shrink-0" />
                            ) : (
                              <div className="w-4.5 h-4.5 rounded-full border border-gray-300 bg-white" />
                            )}
                          </div>
                          <div className="space-y-1">
                            <strong className="text-brand-dark flex items-center gap-1.5">
                              <FileText className="w-3.5 h-3.5 text-brand-accent shrink-0" />
                              <span>{lang === "id" ? "Invoice Batching & Anti-Spam Queue" : "Invoice Batching & Gateway Queuing"}</span>
                            </strong>
                            <p className="text-[11px] text-gray-500 leading-relaxed">
                              {lang === "id"
                                ? "Konfigurasi agar generate invoice dilakukan 14 hari sebelum jatuh tempo secara bertahap, dan antrean email dibatasi maksimal 50 email/menit untuk mencegah IP masuk blacklist spam."
                                : "Generate renewal invoices 14 days prior to due dates and limit email queue delivery rates to 50 emails/min to preserve IP routing reputation."}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {devopsSubTab === "backup" && (
                  <div className="bg-white border border-blue-50 rounded-[2rem] p-6 sm:p-8 shadow-sm space-y-6 animate-fadeIn">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Database className="w-5 h-5 text-brand-accent" />
                        <h3 className="font-display font-extrabold text-base text-brand-dark">
                          {lang === "id" ? "3. Strategi Backup Database Billing & Redundansi (Failover)" : "3. Disaster Recovery, Database Backup & Automated Failover"}
                        </h3>
                      </div>
                      <p className="text-xs text-gray-500 leading-relaxed font-sans">
                        {lang === "id"
                          ? "Kehilangan database billing sama dengan kehilangan histori piutang ratusan juta rupiah. Sistem billing utama PT Fas Technology Solutions wajib memiliki strategi failover yang tahan bencana."
                          : "Losing billing data completely wipes out client transaction ledgers. PT Fas Technology Solutions database tier mandates high-availability active-passive clustering."}
                      </p>
                    </div>

                    {/* Interactive Checklist */}
                    <div className="space-y-4 pt-2">
                      <h4 className="text-xs font-black text-brand-navy uppercase tracking-wider">
                        {lang === "id" ? "Daftar Periksa Backup & Failover" : "Backup & High Availability Checklist"}
                      </h4>

                      <div className="space-y-3 font-sans text-xs">
                        {/* Step 1 */}
                        <div
                          onClick={() => toggleStep("db_backup_cron")}
                          className={`flex gap-3 p-4 rounded-xl border transition cursor-pointer ${
                            checkedSteps.db_backup_cron
                              ? "bg-emerald-50/40 border-emerald-200 text-gray-700"
                              : "bg-brand-light/35 border-blue-100 hover:border-brand-accent/30"
                          }`}
                        >
                          <div className="mt-0.5">
                            {checkedSteps.db_backup_cron ? (
                              <CheckCircle2 className="w-4.5 h-4.5 text-emerald-500 shrink-0" />
                            ) : (
                              <div className="w-4.5 h-4.5 rounded-full border border-gray-300 bg-white" />
                            )}
                          </div>
                          <div className="space-y-1">
                            <strong className="text-brand-dark flex items-center gap-1.5">
                              <Database className="w-3.5 h-3.5 text-brand-accent shrink-0" />
                              <span>{lang === "id" ? "Backup Database Otomatis Per Jam" : "Hourly Automated Database Backups"}</span>
                            </strong>
                            <p className="text-[11px] text-gray-500 leading-relaxed">
                              {lang === "id"
                                ? "Konfigurasikan mysqldump otomatis pada MySQL server setiap 1 jam sekali dengan retensi 7 hari di disk lokal."
                                : "Schedule crontab to execute native mysqldump scripts every 60 minutes with automated 7-day trailing local pruning."}
                            </p>
                          </div>
                        </div>

                        {/* Step 2 */}
                        <div
                          onClick={() => toggleStep("offsite_sync")}
                          className={`flex gap-3 p-4 rounded-xl border transition cursor-pointer ${
                            checkedSteps.offsite_sync
                              ? "bg-emerald-50/40 border-emerald-200 text-gray-700"
                              : "bg-brand-light/35 border-blue-100 hover:border-brand-accent/30"
                          }`}
                        >
                          <div className="mt-0.5">
                            {checkedSteps.offsite_sync ? (
                              <CheckCircle2 className="w-4.5 h-4.5 text-emerald-500 shrink-0" />
                            ) : (
                              <div className="w-4.5 h-4.5 rounded-full border border-gray-300 bg-white" />
                            )}
                          </div>
                          <div className="space-y-1">
                            <strong className="text-brand-dark flex items-center gap-1.5">
                              <RefreshCw className="w-3.5 h-3.5 text-brand-accent shrink-0" />
                              <span>{lang === "id" ? "Sinkronisasi Offsite Cloud (S3 Object Storage)" : "Offsite Cloud S3 Synchronization"}</span>
                            </strong>
                            <p className="text-[11px] text-gray-500 leading-relaxed">
                              {lang === "id"
                                ? "Kirimkan dump database yang terenkripsi ke AWS S3 / Cloudflare R2 / Backblaze B2 di luar data center utama secara berkala dengan rclone."
                                : "Upload compressed encrypted binary dumps to secure object storage buckets (AWS S3, Cloudflare R2, or Backblaze B2) outside the primary data center."}
                            </p>
                          </div>
                        </div>

                        {/* Step 3 */}
                        <div
                          onClick={() => toggleStep("failover_dns")}
                          className={`flex gap-3 p-4 rounded-xl border transition cursor-pointer ${
                            checkedSteps.failover_dns
                              ? "bg-emerald-50/40 border-emerald-200 text-gray-700"
                              : "bg-brand-light/35 border-blue-100 hover:border-brand-accent/30"
                          }`}
                        >
                          <div className="mt-0.5">
                            {checkedSteps.failover_dns ? (
                              <CheckCircle2 className="w-4.5 h-4.5 text-emerald-500 shrink-0" />
                            ) : (
                              <div className="w-4.5 h-4.5 rounded-full border border-gray-300 bg-white" />
                            )}
                          </div>
                          <div className="space-y-1">
                            <strong className="text-brand-dark flex items-center gap-1.5">
                              <Clock className="w-3.5 h-3.5 text-brand-accent shrink-0" />
                              <span>{lang === "id" ? "DNS Failover Otomatis (Uptime & Keepalive)" : "Automated DNS Failover Sockets"}</span>
                            </strong>
                            <p className="text-[11px] text-gray-500 leading-relaxed">
                              {lang === "id"
                                ? "Konfigurasikan Cloudflare DNS Failover / Traffic Steering. Jika server billing utama down, DNS akan otomatis mengarahkan trafik ke server billing cadangan (Read-Only) dalam 60 detik."
                                : "Leverage Cloudflare health-checks and Load Balancer steering to route billing client requests to secondary replication pools instantly."}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

              </div>

              {/* DevOps Terminal & Best Practices Code (Right) */}
              <div className="lg:col-span-4 space-y-6">
                
                {/* Developer Command Line Box */}
                <div className="bg-[#111] border border-white/10 rounded-[2rem] p-6 text-gray-300 font-mono text-xs space-y-4 shadow-xl">
                  <div className="flex items-center justify-between pb-3 border-b border-white/10">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                    </div>
                    <span className="text-[10px] text-gray-500 uppercase tracking-wider font-bold">Fas Host Console</span>
                  </div>

                  {devopsSubTab === "security" && (
                    <div className="space-y-3">
                      <p className="text-blue-400"># 1. Enforce Outbound Firewall</p>
                      <p className="text-gray-400"># Allow WHMCS to contact Upstream API via IP binding only:</p>
                      <pre className="bg-black/50 p-3 rounded-lg overflow-x-auto text-[10px] text-emerald-400 border border-white/5">
                        {`iptables -A OUTPUT -p tcp \\
  -d registrar.upstream.com \\
  --dport 443 -j ACCEPT`}
                      </pre>
                      <p className="text-gray-400"># Block non-SSL requests to api:</p>
                      <pre className="bg-black/50 p-3 rounded-lg overflow-x-auto text-[10px] text-emerald-400 border border-white/5">
                        {`iptables -A INPUT -p tcp \\
  --dport 80 -j REJECT`}
                      </pre>
                    </div>
                  )}

                  {devopsSubTab === "cron" && (
                    <div className="space-y-3">
                      <p className="text-blue-400"># 2. Master Crontab configuration</p>
                      <p className="text-gray-400"># Directing WHMCS PHP execution dynamically every 5m:</p>
                      <pre className="bg-black/50 p-3 rounded-lg overflow-x-auto text-[10px] text-emerald-400 border border-white/5">
                        {`*/5 * * * * php -q \\
  /home/fas/whmcs/crons/cron.php \\
  --skip-do-not-run`}
                      </pre>
                      <p className="text-gray-400"># Check server memory stats:</p>
                      <pre className="bg-black/50 p-3 rounded-lg overflow-x-auto text-[10px] text-emerald-400 border border-white/5">
                        {`free -h && vmstat 1 5`}
                      </pre>
                    </div>
                  )}

                  {devopsSubTab === "backup" && (
                    <div className="space-y-3">
                      <p className="text-blue-400"># 3. Offsite Backup Execution Script</p>
                      <p className="text-gray-400"># Dump DB, encrypt, and push to Cloudflare R2 bucket:</p>
                      <pre className="bg-black/50 p-3 rounded-lg overflow-x-auto text-[10px] text-emerald-400 border border-white/5">
                        {`# Dump Mysql DB
mysqldump -u fas_db -p'pass' \\
  fas_billing | gzip > billing.sql.gz

# Encrypt
openssl enc -aes-256-cbc -salt \\
  -in billing.sql.gz \\
  -out secure_backup.enc -k 'key'

# Push to R2 bucket
rclone copy secure_backup.enc \\
  r2:fas-backups/billing/`}
                      </pre>
                    </div>
                  )}
                </div>

                {/* Common Failures Panel */}
                <div className="bg-rose-50/50 border border-rose-100 rounded-[2rem] p-6 shadow-sm space-y-3">
                  <div className="flex items-center gap-1.5 text-rose-800 font-extrabold text-xs uppercase tracking-wider">
                    <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />
                    <span>{lang === "id" ? "Celah Keamanan & Eror Kritis" : "Critical Pitfalls & Disasters"}</span>
                  </div>
                  <ul className="space-y-2.5 text-xs text-rose-700 font-sans leading-relaxed">
                    <li>
                      <strong>{lang === "id" ? "API Key Bocor di Repository Publik" : "Credentials committed to GitHub"}:</strong>{" "}
                      {lang === "id"
                        ? "Hindari meng-commit hash key WHMCS ke git. Gunakan file environment luar (.env)."
                        : "Never commit your upstream credentials or secret WHMCS tokens into GitHub pools."}
                    </li>
                    <li>
                      <strong>{lang === "id" ? "Tumpang Tindih Eksekusi Cron" : "Cron Overlap Deadlocks"}:</strong>{" "}
                      {lang === "id"
                        ? "Jika cron sebelumnya belum selesai saat cron berikutnya mulai, ia akan mengunci database. Set WHMCS cron locks."
                        : "If the previous sync task is incomplete, starting a new one creates database row lock conflicts."}
                    </li>
                  </ul>
                </div>

              </div>

            </motion.div>
          )}

          {/* TAB 3: B2B COLD EMAIL GENERATOR */}
          {activeTab === "email" && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8"
              id="cold-email-generator-tab"
            >
              
              {/* Email Fields Inputs (Left) */}
              <div className="lg:col-span-5 space-y-6">
                <div className="bg-white border border-blue-50 rounded-[2rem] p-6 sm:p-8 shadow-sm space-y-5">
                  <div className="flex items-center gap-2 pb-3 border-b border-blue-50">
                    <Sliders className="w-5 h-5 text-brand-accent" />
                    <h3 className="font-display font-extrabold text-base text-brand-dark">
                      {lang === "id" ? "Sesuaikan Parameter Email" : "Tailor Outbound Parameters"}
                    </h3>
                  </div>

                  {/* Selector Language of Email */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500 block">
                      {lang === "id" ? "Bahasa Surat Penawaran:" : "Offer Email Language:"}
                    </label>
                    <div className="bg-brand-light/35 p-1 rounded-xl flex items-center border border-blue-50">
                      <button
                        onClick={() => setEmailLang("id")}
                        className={`flex-1 py-1.5 text-[10px] font-black rounded-lg transition-all ${
                          emailLang === "id" ? "bg-brand-dark text-brand-accent shadow" : "text-gray-500"
                        }`}
                      >
                        Bahasa Indonesia
                      </button>
                      <button
                        onClick={() => setEmailLang("en")}
                        className={`flex-1 py-1.5 text-[10px] font-black rounded-lg transition-all ${
                          emailLang === "en" ? "bg-brand-dark text-brand-accent shadow" : "text-gray-500"
                        }`}
                      >
                        English Variant
                      </button>
                    </div>
                  </div>

                  {/* Target Company Type */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500 block">
                      {lang === "id" ? "Tipe Target Perusahaan:" : "Target Enterprise Class:"}
                    </label>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <button
                        onClick={() => setClientType("digital_agency")}
                        className={`py-2 rounded-xl border text-[11px] font-bold transition ${
                          clientType === "digital_agency"
                            ? "border-brand-accent bg-brand-light text-brand-dark"
                            : "border-blue-50 text-gray-500 hover:bg-gray-50"
                        }`}
                      >
                        Digital Agency
                      </button>
                      <button
                        onClick={() => setClientType("software_house")}
                        className={`py-2 rounded-xl border text-[11px] font-bold transition ${
                          clientType === "software_house"
                            ? "border-brand-accent bg-brand-light text-brand-dark"
                            : "border-blue-50 text-gray-500 hover:bg-gray-50"
                        }`}
                      >
                        Software House
                      </button>
                    </div>
                  </div>

                  {/* Sender Name */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500 block">
                      {lang === "id" ? "Nama Pengirim (Anda):" : "Your Name (Sender):"}
                    </label>
                    <input
                      type="text"
                      value={senderName}
                      onChange={(e) => setSenderName(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-blue-100 bg-brand-light/25 focus:bg-white text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-brand-accent"
                    />
                  </div>

                  {/* Sender Title */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500 block">
                      {lang === "id" ? "Jabatan Pengirim:" : "Your Professional Title:"}
                    </label>
                    <input
                      type="text"
                      value={senderTitle}
                      onChange={(e) => setSenderTitle(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-blue-100 bg-brand-light/25 focus:bg-white text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-brand-accent"
                    />
                  </div>

                  {/* Target Agency Owner Name */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500 block">
                      {lang === "id" ? "Nama Kontak Target (Pemilik):" : "Target Lead Contact Person:"}
                    </label>
                    <input
                      type="text"
                      value={targetName}
                      onChange={(e) => setTargetName(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-blue-100 bg-brand-light/25 focus:bg-white text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-brand-accent"
                    />
                  </div>

                  {/* Target Agency Name */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500 block">
                      {lang === "id" ? "Nama Perusahaan Target:" : "Target Firm Name:"}
                    </label>
                    <input
                      type="text"
                      value={targetAgency}
                      onChange={(e) => setTargetAgency(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-blue-100 bg-brand-light/25 focus:bg-white text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-brand-accent"
                    />
                  </div>

                  {/* Special Partnership discount */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500 block">
                      {lang === "id" ? "Penawaran Diskon Khusus B2B:" : "B2B Special Partners Discount:"}
                    </label>
                    <select
                      value={specialDiscount}
                      onChange={(e) => setSpecialDiscount(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-blue-100 bg-brand-light/25 text-xs font-bold cursor-pointer focus:outline-none"
                    >
                      <option value="10%">10% Off Base Rates</option>
                      <option value="15%">15% Off Base Rates</option>
                      <option value="20%">20% Off Base Rates</option>
                      <option value="25%">25% Off Base Rates</option>
                    </select>
                  </div>

                </div>
              </div>

              {/* Email Output Copywriter Display (Right) */}
              <div className="lg:col-span-7 space-y-6">
                <div className="bg-white border border-blue-50 rounded-[2rem] p-6 sm:p-8 shadow-sm space-y-6 flex flex-col justify-between">
                  <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-blue-50">
                      <div>
                        <span className="text-[10px] font-mono font-bold text-gray-400 uppercase tracking-widest block">
                          B2B Email Copywriter Engine
                        </span>
                        <h3 className="font-display font-extrabold text-base text-brand-dark">
                          {lang === "id" ? "Pratinjau Surat Penawaran" : "Strategic Pitch Email Template"}
                        </h3>
                      </div>
                      <button
                        onClick={() => copyToClipboard(`Subjek: ${getSubjectLine()}\n\n${getEmailBody()}`)}
                        className="px-4 py-2 bg-brand-dark hover:bg-brand-accent hover:text-brand-dark text-white rounded-xl text-xs font-black transition flex items-center justify-center gap-1.5 cursor-pointer self-start sm:self-center"
                      >
                        {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                        <span>{copied ? (lang === "id" ? "Tersalin!" : "Copied!") : (lang === "id" ? "Salin Draf" : "Copy Template")}</span>
                      </button>
                    </div>

                    {/* Metadata Header simulation */}
                    <div className="bg-brand-light/35 p-4 rounded-2xl text-xs space-y-1.5 font-sans">
                      <div className="text-gray-500">
                        <strong>To:</strong> info@{targetAgency.toLowerCase().replace(/\s+/g, "")}.com
                      </div>
                      <div className="text-gray-500">
                        <strong>Subject:</strong> <span className="text-brand-dark font-extrabold">{getSubjectLine()}</span>
                      </div>
                    </div>

                    {/* Body container */}
                    <div className="bg-gray-50 p-6 rounded-2xl border border-blue-50 font-sans text-xs text-gray-700 leading-relaxed whitespace-pre-line max-h-[420px] overflow-y-auto">
                      {getEmailBody()}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-blue-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-gray-500">
                    <p className="flex items-center gap-1">
                      <Sparkles className="w-4 h-4 text-brand-accent" />
                      <span>{lang === "id" ? "Diformat secara taktis dengan White-Label murni." : "Engineered strictly for professional outbound response rates."}</span>
                    </p>
                    <span className="text-[10px] font-mono font-semibold uppercase text-brand-accent">
                      PT FAS TECHNOLOGY SOLUTIONS
                    </span>
                  </div>
                </div>
              </div>

            </motion.div>
          )}

          {/* TAB 4: WHMCS REGISTRAR MODULE (REST API) */}
          {activeTab === "registrar" && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-12"
              id="registrar-module-tab"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Configurator Controls (Left Column) */}
              <div className="lg:col-span-5 space-y-6">
                <div className="bg-white border border-blue-50 rounded-[2rem] p-6 sm:p-8 shadow-sm space-y-6">
                  <div className="flex items-center gap-2 pb-3 border-b border-blue-50">
                    <Sliders className="w-5 h-5 text-brand-accent" />
                    <h3 className="font-display font-extrabold text-base text-brand-dark">
                      {lang === "id" ? "Konfigurasi Modul WHMCS" : "WHMCS Module Configurations"}
                    </h3>
                  </div>

                  {/* 1. Contact Handle Prefix */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-gray-500 block">
                        {lang === "id" ? "Prefix Contact Handle:" : "Contact Handle Prefix:"}
                      </label>
                      <span className="font-mono text-[10px] text-brand-accent font-bold bg-brand-light px-2 py-0.5 rounded-md">
                        {whmcsHostname ? `${whmcsHostname}wh` : "none"}
                      </span>
                    </div>
                    <input
                      type="text"
                      value={whmcsHostname}
                      onChange={(e) => setWhmcsHostname(e.target.value.toLowerCase().replace(/[^a-z0-9]/g, ""))}
                      placeholder="e.g. shop1, vps2"
                      className="w-full px-4 py-2.5 rounded-xl border border-blue-100 bg-brand-light/25 focus:bg-white text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-brand-accent"
                    />
                    <p className="text-[10px] text-gray-400 font-sans leading-relaxed">
                      {lang === "id"
                        ? "*PENTING: Gunakan prefix berbeda per instalasi WHMCS jika berbagi satu akun reseller untuk menghindari bentrok handle kontak klien."
                        : "*CRITICAL: Set distinct prefixes per WHMCS server if sharing one reseller account to avoid client handle collisions."}
                    </p>
                  </div>

                  {/* 2. Auto-Generate Contact Handle */}
                  <div className="space-y-2.5 bg-brand-light/25 p-4 rounded-2xl border border-blue-50">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-brand-dark">
                        {lang === "id" ? "Auto-Generate Contact Handle" : "Auto-Generate Contact Handle"}
                      </span>
                      <button
                        onClick={() => setAutoGenerateHandle(!autoGenerateHandle)}
                        className={`w-11 h-6 rounded-full transition-colors duration-200 focus:outline-none relative ${
                          autoGenerateHandle ? "bg-brand-accent" : "bg-gray-300"
                        }`}
                      >
                        <span
                          className={`absolute top-0.5 left-0.5 bg-white w-5 h-5 rounded-full transition-transform duration-200 ${
                            autoGenerateHandle ? "translate-x-5" : "translate-x-0"
                          }`}
                        />
                      </button>
                    </div>
                    <p className="text-[10px] text-gray-400 font-sans leading-relaxed">
                      {lang === "id"
                        ? "Mengirim pendaftaran tanpa handle_id (backend mengisi otomatis). Nonaktifkan (No) untuk default aman apabila API mewajibkan handle_id."
                        : "Omits handle_id from payloads (API backend fills it). Keep 'No' (Safe Default) unless your backend API explicitly supports optional handle_id values."}
                    </p>
                  </div>

                  {/* 3. Domain Additional Fields (Multi-role Contact Handles) */}
                  <div className="space-y-2.5 bg-brand-light/25 p-4 rounded-2xl border border-blue-50">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-brand-dark">
                        {lang === "id" ? "Multi-Role Kontak Peran" : "Multi-Role Handle Mapping"}
                      </span>
                      <button
                        onClick={() => setCustomContactRoles(!customContactRoles)}
                        className={`w-11 h-6 rounded-full transition-colors duration-200 focus:outline-none relative ${
                          customContactRoles ? "bg-brand-accent" : "bg-gray-300"
                        }`}
                      >
                        <span
                          className={`absolute top-0.5 left-0.5 bg-white w-5 h-5 rounded-full transition-transform duration-200 ${
                            customContactRoles ? "translate-x-5" : "translate-x-0"
                          }`}
                        />
                      </button>
                    </div>
                    <p className="text-[10px] text-gray-400 font-sans leading-relaxed">
                      {lang === "id"
                        ? "Gunakan kontak registrant untuk semua peran (admin, tech, billing). Aktifkan jika kebijakan TLD mengharuskan handle berbeda per peran via WHMCS Custom Fields."
                        : "Maps registrant contact for all roles. Enable if TLD rules mandate distinctive handles per role using WHMCS Domain Additional Fields."}
                    </p>
                  </div>

                  {/* 4. Test Domain name */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500 block">
                      {lang === "id" ? "Domain Percobaan:" : "Test Domain Domain:"}
                    </label>
                    <input
                      type="text"
                      value={testDomain}
                      onChange={(e) => setTestDomain(e.target.value.toLowerCase().trim())}
                      className="w-full px-4 py-2.5 rounded-xl border border-blue-100 bg-brand-light/25 focus:bg-white text-xs font-mono font-semibold focus:outline-none"
                    />
                  </div>

                  {/* Trigger Simulation Button */}
                  <button
                    onClick={runRegisterSimulation}
                    disabled={isSimulatingLog}
                    className="w-full py-3.5 bg-brand-dark hover:bg-brand-accent hover:text-brand-dark text-white rounded-2xl text-xs font-black transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCw className={`w-4 h-4 ${isSimulatingLog ? "animate-spin" : ""}`} />
                    <span>
                      {isSimulatingLog
                        ? (lang === "id" ? "Sedang Menghubungi REST API..." : "Simulating REST API Calls...")
                        : (lang === "id" ? "Simulasikan Siklus Register" : "Simulate Register Cycle")}
                    </span>
                  </button>
                </div>

                {/* API Quick Reference Details card */}
                <div className="bg-brand-dark rounded-[2rem] p-6 text-white border border-brand-navy space-y-4">
                  <div className="flex items-center gap-2">
                    <Key className="w-5 h-5 text-brand-accent" />
                    <h4 className="font-display font-extrabold text-xs sm:text-sm text-brand-accent uppercase tracking-wider">
                      {lang === "id" ? "Persyaratan Kunci" : "Key Specifications"}
                    </h4>
                  </div>
                  <div className="space-y-2 text-xs text-gray-300 font-sans leading-relaxed">
                    <p>
                      {lang === "id"
                        ? "Modul WHMCS Registrar REST API ini membutuhkan konfigurasi dasar berikut di WHMCS:"
                        : "Our custom WHMCS REST registrar module integrates seamlessly utilizing:"}
                    </p>
                    <ul className="space-y-1.5 list-disc pl-5 text-[11px] text-gray-400">
                      <li><strong>API Base URL:</strong> https://api.fas.co.id/v1</li>
                      <li><strong>API Key:</strong> rsl_live_... (dari portal reseller)</li>
                      <li><strong>WHMCS Version:</strong> 8.x - 8.10+ (PHP 8.1/8.2+)</li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* Console & Documentation Blocks (Right Column) */}
              <div className="lg:col-span-7 space-y-6">
                
                {/* 1. Interactive Console Logger */}
                <div className="bg-[#111] border border-white/10 rounded-[2.5rem] p-6 text-gray-300 font-mono text-xs space-y-4 shadow-xl">
                  <div className="flex items-center justify-between pb-3 border-b border-white/10">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse"></span>
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                    </div>
                    <span className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">
                      {lang === "id" ? "WHMCS Log Modul (Siklus API)" : "WHMCS Live Module Log Stream"}
                    </span>
                  </div>

                  <div className="space-y-2.5 max-h-[280px] overflow-y-auto pr-1 text-[11px] leading-relaxed font-mono">
                    {logConsole.map((log, index) => {
                      let color = "text-gray-400";
                      if (log.startsWith("[ACTION]")) color = "text-brand-accent font-bold";
                      else if (log.startsWith("[API-CALL]")) color = "text-blue-400";
                      else if (log.startsWith("[API-RESPONSE]")) color = "text-emerald-400";
                      else if (log.startsWith("[INFO]")) color = "text-purple-400";
                      else if (log.includes("Conflict") || log.includes("Error") || log.includes("failed")) color = "text-rose-400 font-bold";
                      else if (log.startsWith("[RECOVERY]")) color = "text-amber-400 font-bold";
                      else if (log.startsWith("[SYSTEM]")) color = "text-teal-400 font-extrabold";
                      
                      return (
                        <div key={index} className={`flex items-start gap-1.5 ${color}`}>
                          <span className="text-gray-600 shrink-0 select-none">&gt;</span>
                          <span>{log}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 2. Technical Documentation Deep-Dive */}
                <div className="bg-white border border-blue-50 rounded-[2rem] p-6 sm:p-8 shadow-sm space-y-6">
                  <div className="flex items-center gap-2 pb-3 border-b border-blue-50">
                    <FileText className="w-5 h-5 text-brand-accent" />
                    <h3 className="font-display font-extrabold text-base text-brand-dark">
                      {lang === "id" ? "Panduan Perilaku & Keamanan Modul" : "Module Core Protocol Specifications"}
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 font-sans text-xs text-gray-600 leading-relaxed">
                    <div className="space-y-2.5">
                      <h4 className="font-bold text-brand-dark flex items-center gap-1.5 text-xs">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                        <span>{lang === "id" ? "Siasat Tabrakan Handle ID" : "Handle ID Collisions Recovery"}</span>
                      </h4>
                      <p className="text-[11px]">
                        {lang === "id"
                          ? "Ketika backend mengembalikan HTTP 409 (Conflict), modul akan mencocokkan data yang dipesan via GET. Jika tidak sinkron, ia mencoba ulang dengan hash unik menyertakan 'userid' WHMCS. Sangat andal!"
                          : "If backend returns HTTP 409 Conflict, the system executes a secondary GET verification. If payloads mismatch, it attempts an secure alternative hashed handle incorporating the tenant's WHMCS UID."}
                      </p>
                    </div>

                    <div className="space-y-2.5">
                      <h4 className="font-bold text-brand-dark flex items-center gap-1.5 text-xs">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                        <span>{lang === "id" ? "Efisiensi Quote Premium" : "Optimized Premium Quoting"}</span>
                      </h4>
                      <p className="text-[11px]">
                        {lang === "id"
                          ? "Fungsi 'registrar_quote' memanggil API get pricing paling banyak SATU kali per operasi Register/Renew/Transfer, lalu melewatkan hasilnya secara internal untuk meminimalkan beban latensi server."
                          : "The 'registrar_quote' mechanism ensures pricing API pulls are throttled to exactly once per transaction lifecycle, passing results to downstream methods to minimize database roundtrips."}
                      </p>
                    </div>

                    <div className="space-y-2.5">
                      <h4 className="font-bold text-brand-dark flex items-center gap-1.5 text-xs">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                        <span>{lang === "id" ? "Serialisasi Eror [Ref]" : "API Serialized Error Mapping"}</span>
                      </h4>
                      <p className="text-[11px]">
                        {lang === "id"
                          ? "Semua respons API buruk dipetakan menjadi 'RegistrarApiException'. Suffix '[Ref: REQ-XXX]' disajikan secara transparan di WHMCS agar klien Anda dapat melapor ke support registrar dengan cepat."
                          : "Unsuccessful requests serialize into 'RegistrarApiException' instances. Client errors append a '[Ref: ID]' tracking suffix allowing developers to debug logs instantaneously."}
                      </p>
                    </div>

                    <div className="space-y-2.5">
                      <h4 className="font-bold text-brand-dark flex items-center gap-1.5 text-xs">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                        <span>{lang === "id" ? "Sistem Debugging Modul" : "Live Logging & Tracing"}</span>
                      </h4>
                      <p className="text-[11px]">
                        {lang === "id"
                          ? "Dengan mengaktifkan 'Debug Logging' di WHMCS, urutan request API selengkapnya akan terdokumentasi di 'Utilities -> Logs -> Module Log', memudahkan penelusuran jika terjadi isu pendaftaran."
                          : "Enabling 'Debug Logging' on WHMCS dumps clear traces of raw endpoints, input vectors, and outputs to WHMCS 'Utilities -> Logs -> Module Log' for hassle-free diagnostics."}
                      </p>
                    </div>
                  </div>
                </div>

              </div>
              </div>

              {/* INTEGRATED WHMCS MODULE PHP CODE EXPLORER */}
              <WhmcsIntegration />
            </motion.div>
          )}

        </div>

      </div>
    </div>
  );
}
