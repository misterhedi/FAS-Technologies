import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  CheckCircle, 
  CreditCard, 
  ArrowLeft, 
  Download, 
  Key, 
  Loader2, 
  Sparkles, 
  Receipt,
  ShieldCheck,
  Building,
  Smartphone
} from "lucide-react";

interface CartItem {
  id: string;
  name: { id: string; en: string };
  price: number;
  quantity: number;
  type: "service" | "software";
}

interface CheckoutSandboxProps {
  lang: "id" | "en";
  cart: CartItem[];
  onSuccess: (order: any) => void;
  onBackToStore: () => void;
}

export default function CheckoutSandbox({ lang, cart, onSuccess, onBackToStore }: CheckoutSandboxProps) {
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");
  const [loading, setLoading] = useState(false);
  const [settings, setSettings] = useState<any>(null);
  
  // Sandbox Modal State
  const [showSandbox, setShowSandbox] = useState(false);
  const [sandboxStatus, setSandboxStatus] = useState<"pending" | "authorizing" | "success">("pending");
  const [createdOrder, setCreatedOrder] = useState<any>(null);

  React.useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await fetch("/api/settings");
        if (res.ok) {
          const data = await res.json();
          setSettings(data);
          if (data) {
            // Pick first active
            if (data.bank_transfer_enabled !== false) {
              setPaymentMethod(`Transfer Bank: ${data.bank_transfer_name || "Bank Mandiri"}`);
            } else if (data.midtrans_enabled) {
              setPaymentMethod("Midtrans Secure Gateway");
            } else if (data.duitku_enabled) {
              setPaymentMethod("Duitku Payment Gateway");
            } else if (data.dana_enabled !== false) {
              setPaymentMethod("DANA E-Wallet");
            } else if (data.ovo_enabled !== false) {
              setPaymentMethod("OVO E-Wallet");
            } else {
              setPaymentMethod("Virtual Account Mandiri");
            }
          } else {
            setPaymentMethod("Virtual Account Mandiri");
          }
        }
      } catch (e) {
        console.error("Failed to load settings:", e);
        setPaymentMethod("Virtual Account Mandiri");
      }
    };
    fetchSettings();
  }, []);

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const formatPrice = (value: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0
    }).format(value);
  };

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName || !customerEmail || cart.length === 0) return;

    setLoading(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_email: customerEmail,
          customer_name: customerName,
          payment_method: paymentMethod,
          items: cart.map(item => ({
            product_id: item.id,
            quantity: item.quantity
          }))
        })
      });

      if (res.ok) {
        const data = await res.json();
        setCreatedOrder(data.order);
        setShowSandbox(true);
      }
    } catch (err) {
      console.error("Order creation failed:", err);
    } finally {
      setLoading(false);
    }
  };

  const simulatePayment = async () => {
    if (!createdOrder) return;
    setSandboxStatus("authorizing");
    
    try {
      // Hit backend API to mark order as paid
      const res = await fetch(`/api/orders/${createdOrder.id}/pay`, {
        method: "POST"
      });
      if (res.ok) {
        const data = await res.json();
        setTimeout(() => {
          setSandboxStatus("success");
          setCreatedOrder(data.order);
        }, 2000);
      }
    } catch (err) {
      console.error("Payment simulation error:", err);
    }
  };

  const finalizeOrder = () => {
    setShowSandbox(false);
    onSuccess(createdOrder);
  };

  return (
    <div className="bg-brand-light/35 min-h-screen py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        
        {/* Back Link */}
        <button
          onClick={onBackToStore}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-blue-100 bg-white hover:bg-brand-light text-brand-navy hover:text-brand-accent text-xs sm:text-sm font-bold transition-all shadow-sm active:scale-95 mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{lang === "id" ? "Kembali ke Toko" : "Back to Store"}</span>
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Checkout billing details (7 columns) */}
          <div className="lg:col-span-7 bg-white rounded-3xl border border-blue-50 p-6 sm:p-8 shadow-sm space-y-6">
            <h2 className="font-display font-extrabold text-xl sm:text-2xl text-brand-dark pb-4 border-b border-blue-50">
              {lang === "id" ? "Informasi Penagihan & Pembayaran" : "Billing & Payment Information"}
            </h2>

            <form onSubmit={handleCheckoutSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-500">
                  {lang === "id" ? "Nama Lengkap" : "Full Name"} *
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Budi Santoso"
                  className="w-full px-4 py-2.5 rounded-xl border border-blue-100 focus:border-brand-accent focus:outline-none text-sm bg-white"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-500">
                  {lang === "id" ? "Alamat Email" : "Email Address"} *
                </label>
                <input
                  type="email"
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full px-4 py-2.5 rounded-xl border border-blue-100 focus:border-brand-accent focus:outline-none text-sm bg-white"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold text-gray-500">
                  {lang === "id" ? "Metode Pembayaran (Sandbox)" : "Payment Method (Sandbox Mode)"} *
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {(() => {
                    const paymentOptions = [];
                    if (settings) {
                      if (settings.bank_transfer_enabled !== false) {
                        paymentOptions.push({
                          id: `Transfer Bank: ${settings.bank_transfer_name || "Bank Mandiri"}`,
                          desc: lang === "id" 
                            ? `Transfer ${settings.bank_transfer_name || "Bank Mandiri"}` 
                            : `Transfer (${settings.bank_transfer_name || "Bank Mandiri"})`,
                          icon: Building,
                          info: `${settings.bank_transfer_account} a/n ${settings.bank_transfer_holder}`
                        });
                      }
                      if (settings.midtrans_enabled) {
                        paymentOptions.push({
                          id: "Midtrans Secure Gateway",
                          desc: "Midtrans Gateway (Sandbox)",
                          icon: ShieldCheck,
                          info: lang === "id" ? "Otomatis & Real-time" : "Automated & Real-time"
                        });
                      }
                      if (settings.duitku_enabled) {
                        paymentOptions.push({
                          id: "Duitku Payment Gateway",
                          desc: "Duitku Gateway (Sandbox)",
                          icon: CreditCard,
                          info: lang === "id" ? "QRIS, E-Wallet, VA" : "QRIS, E-Wallet, VA"
                        });
                      }
                      if (settings.dana_enabled !== false) {
                        paymentOptions.push({
                          id: "DANA E-Wallet",
                          desc: "DANA Transfer (Sandbox)",
                          icon: Smartphone,
                          info: settings.dana_phone || "+62 812-3456-7890"
                        });
                      }
                      if (settings.ovo_enabled !== false) {
                        paymentOptions.push({
                          id: "OVO E-Wallet",
                          desc: "OVO Transfer (Sandbox)",
                          icon: Smartphone,
                          info: settings.ovo_phone || "+62 812-3456-7890"
                        });
                      }
                    }

                    const finalPaymentOptions = paymentOptions.length > 0 ? paymentOptions : [
                      { id: "Virtual Account Mandiri", desc: "Mandiri VA (Sandbox)", icon: Building, info: "123-00-1122334-5" },
                      { id: "Virtual Account BCA", desc: "BCA VA (Sandbox)", icon: Building, info: "711-234-5678" },
                      { id: "Credit Card Simulation", desc: "Simulated Credit Card", icon: CreditCard, info: "Simulated Visa/MC" },
                      { id: "GoPay / QRIS Simulator", desc: "GoPay QRIS Sandbox", icon: Smartphone, info: "QR Code Scan" }
                    ];

                    return finalPaymentOptions.map((pay) => (
                      <label
                        key={pay.id}
                        className={`flex flex-col justify-between p-3.5 rounded-xl border cursor-pointer transition-all ${
                          paymentMethod === pay.id
                            ? "border-brand-accent bg-blue-50/50 shadow-sm"
                            : "border-blue-100 hover:bg-brand-light"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <input
                            type="radio"
                            name="payment"
                            value={pay.id}
                            checked={paymentMethod === pay.id}
                            onChange={() => setPaymentMethod(pay.id)}
                            className="text-brand-accent focus:ring-brand-accent"
                          />
                          <pay.icon className={`w-4 h-4 ${paymentMethod === pay.id ? "text-brand-accent" : "text-gray-400"}`} />
                          <span className="text-xs font-bold text-brand-dark leading-none">{pay.desc}</span>
                        </div>
                        {pay.info && (
                          <span className="text-[10px] text-gray-400 font-mono mt-1.5 ml-7 block leading-none truncate">
                            {pay.info}
                          </span>
                        )}
                      </label>
                    ));
                  })()}
                </div>
              </div>

              <div className="pt-6">
                <button
                  type="submit"
                  disabled={loading || cart.length === 0}
                  className="w-full py-4 rounded-xl bg-brand-accent hover:bg-brand-dark hover:text-white text-brand-dark text-sm sm:text-base font-extrabold shadow-lg hover:shadow-brand-accent/20 transition-all duration-300 flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <Loader2 className="w-5 h-5 animate-spin text-brand-dark" />
                  ) : (
                    <ShieldCheck className="w-5 h-5 text-brand-dark" />
                  )}
                  <span>{lang === "id" ? "Proses Checkout Cerdas" : "Process Secure Checkout"}</span>
                </button>
              </div>
            </form>
          </div>

          {/* Cart review checklist (5 columns) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-brand-dark text-white rounded-3xl p-6 border border-brand-navy shadow-lg space-y-4">
              <h3 className="font-display font-extrabold text-lg text-white">
                {lang === "id" ? "Ringkasan Pesanan" : "Order Summary"}
              </h3>

              <div className="space-y-3.5 divide-y divide-white/5">
                {cart.map((item) => (
                  <div key={item.id} className="pt-3 flex justify-between gap-4 text-xs">
                    <div>
                      <div className="font-extrabold text-gray-200 line-clamp-2">
                        {lang === "id" ? item.name.id : item.name.en}
                      </div>
                      <div className="text-gray-400 mt-0.5">
                        {item.quantity} x {formatPrice(item.price)}
                      </div>
                    </div>
                    <div className="font-mono text-brand-accent font-bold">
                      {formatPrice(item.price * item.quantity)}
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t border-white/10 pt-4 flex items-center justify-between">
                <span className="text-sm text-gray-300">{lang === "id" ? "Total Tagihan" : "Grand Total"}</span>
                <span className="font-display text-xl font-extrabold text-brand-accent">
                  {formatPrice(subtotal)}
                </span>
              </div>
            </div>

            {/* Credibility Info Card */}
            <div className="bg-white rounded-2xl border border-blue-50 p-5 flex items-start gap-3.5 text-xs">
              <Sparkles className="w-5 h-5 text-brand-accent shrink-0 animate-pulse" />
              <div className="space-y-1">
                <h4 className="font-display font-extrabold text-brand-dark">
                  {lang === "id" ? "Digital Delivery Instan" : "Instant Digital Delivery"}
                </h4>
                <p className="text-gray-500 leading-relaxed">
                  {lang === "id" 
                    ? "Sistem kami akan langsung memproses Kunci Lisensi (License Key) dan area download sesaat setelah simulasi pembayaran berhasil."
                    : "Our gateway instantly produces unique product License Keys and files download area as soon as sandbox simulation completes."}
                </p>
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* --- PAYMENT GATEWAY SANDBOX POPUP MODAL (Midtrans Style) --- */}
      <AnimatePresence>
        {showSandbox && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-brand-dark/65 backdrop-blur-sm"
              onClick={() => {}} // Block clicking outside to close to protect state
            />

            {/* Modal Body */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ type: "spring", duration: 0.4 }}
              className="bg-white rounded-[2rem] w-full max-w-md overflow-hidden shadow-2xl border border-blue-100 z-10 relative"
              id="sandbox-payment-modal"
            >
              {/* Blue Header Branding */}
              <div className="bg-brand-dark text-white p-5 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-brand-accent" />
                  <span className="font-mono text-xs uppercase tracking-wider font-extrabold text-brand-accent">
                    FAS PAY GATEWAY &middot; SANDBOX
                  </span>
                </div>
                <div className="px-2 py-0.5 rounded bg-amber-500 text-[9px] uppercase font-bold text-white tracking-widest">
                  Test Mode
                </div>
              </div>

              {/* Order Info */}
              {createdOrder && (
                <div className="p-6 space-y-6">
                  <div className="text-center space-y-1">
                    <span className="text-xs text-gray-400 font-mono">Invoice #{createdOrder.order_number}</span>
                    <h3 className="font-display font-extrabold text-2xl text-brand-dark">
                      {formatPrice(createdOrder.total)}
                    </h3>
                    <p className="text-xs font-semibold text-gray-500">
                      {lang === "id" ? "Metode" : "Method"}: {createdOrder.payment_method}
                    </p>
                  </div>

                  <AnimatePresence mode="wait">
                    {sandboxStatus === "pending" && (
                      <motion.div
                        key="sandbox-pending"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="space-y-4"
                      >
                        {/* Interactive Instructions */}
                        <div className="bg-blue-50/50 rounded-xl p-4 border border-blue-100 text-xs text-brand-navy space-y-2 leading-relaxed">
                          <p className="font-extrabold uppercase tracking-wide text-brand-navy">
                            {lang === "id" ? "Skenario Simulasi Pembayaran" : "Payment Simulation Steps"}
                          </p>
                          <p>
                            {lang === "id" 
                              ? "Klik tombol di bawah untuk menyimulasikan transaksi pembayaran sukses tanpa melibatkan dana asli."
                              : "Click the simulate button below to finalize this transaction securely with fake tokens."}
                          </p>
                        </div>

                        <button
                          onClick={simulatePayment}
                          className="w-full py-3.5 rounded-xl bg-brand-accent hover:bg-brand-dark hover:text-white text-brand-dark text-sm font-extrabold shadow-md transition duration-300 flex items-center justify-center gap-2"
                        >
                          <Sparkles className="w-4 h-4 shrink-0" />
                          <span>{lang === "id" ? "Simulasikan Bayar Lunas" : "Simulate Payment Success"}</span>
                        </button>
                      </motion.div>
                    )}

                    {sandboxStatus === "authorizing" && (
                      <motion.div
                        key="sandbox-authorizing"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="py-10 text-center space-y-4"
                      >
                        <Loader2 className="w-10 h-10 animate-spin text-brand-accent mx-auto" />
                        <div className="space-y-1">
                          <p className="text-sm font-extrabold text-brand-dark">
                            {lang === "id" ? "Mengotorisasi Transaksi..." : "Authorizing Transaction..."}
                          </p>
                          <p className="text-xs text-gray-400">
                            {lang === "id" ? "Menghubungkan ke server sandbox perbankan" : "Connecting to secure banking sandbox server"}
                          </p>
                        </div>
                      </motion.div>
                    )}

                    {sandboxStatus === "success" && (
                      <motion.div
                        key="sandbox-success"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        className="space-y-4 text-center"
                      >
                        <CheckCircle className="w-14 h-14 text-emerald-500 mx-auto animate-bounce" />
                        <div className="space-y-1">
                          <h4 className="text-lg font-display font-extrabold text-brand-dark">
                            {lang === "id" ? "PEMBAYARAN SUKSES!" : "PAYMENT COMPLETED!"}
                          </h4>
                          <p className="text-xs text-gray-500">
                            {lang === "id" ? "Kunci lisensi otomatis terbuat!" : "License keys generated successfully!"}
                          </p>
                        </div>

                        {/* Display License and files if software available */}
                        {createdOrder.licenses && createdOrder.licenses.length > 0 && (
                          <div className="bg-brand-light/40 border border-blue-50 rounded-2xl p-4.5 space-y-3.5 text-left">
                            <div className="flex items-center gap-2 text-xs font-mono text-brand-navy font-bold">
                              <Key className="w-4 h-4 text-brand-accent" />
                              <span>{lang === "id" ? "Lisensi Software Anda" : "Your Software License Keys"}:</span>
                            </div>
                            <div className="space-y-1.5">
                              {createdOrder.licenses.map((lic: string, i: number) => (
                                <code key={i} className="block bg-white border border-blue-100 p-2 rounded-lg text-xs font-mono font-bold text-brand-accent select-all shadow-sm">
                                  {lic}
                                </code>
                              ))}
                            </div>
                            
                            <button
                              onClick={() => {
                                alert(lang === "id" ? "Mengunduh file installer software (mock)..." : "Downloading software installer file (mock)...");
                              }}
                              className="w-full py-2 bg-brand-dark hover:bg-brand-accent hover:text-brand-dark rounded-lg text-xs text-white font-extrabold transition flex items-center justify-center gap-1.5"
                            >
                              <Download className="w-3.5 h-3.5" />
                              <span>{lang === "id" ? "Unduh File Software" : "Download Software Installer"}</span>
                            </button>
                          </div>
                        )}

                        <button
                          onClick={finalizeOrder}
                          className="w-full py-3 bg-brand-dark hover:bg-brand-navy text-white font-extrabold text-sm rounded-xl transition shadow-md"
                        >
                          {lang === "id" ? "Lihat Invoice & Selesai" : "View Invoice & Finish"}
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
