import { useState, useEffect } from "react";
import { 
  Receipt, 
  Trash2, 
  Check, 
  X, 
  Eye, 
  DollarSign, 
  ShieldAlert, 
  Sparkles,
  Key,
  FileDown
} from "lucide-react";
import { jsPDF } from "jspdf";

interface Order {
  id: string;
  order_number: string;
  user_email: string;
  customer_name: string;
  payment_method: string;
  status: "Pending" | "Paid" | "Completed" | "Cancelled";
  total: number;
  licenses: string[];
  items: {
    product_id: string;
    product_name: { id: string; en: string };
    price: number;
    quantity: number;
  }[];
  created_at: string;
}

interface OrderCMSProps {
  lang: "id" | "en";
}

export default function OrderCMS({ lang }: OrderCMSProps) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/orders");
      if (res.ok) {
        const data = await res.json();
        setOrders(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const downloadInvoicePDF = (order: Order) => {
    const doc = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4"
    });

    // Color Palette - Corporate Navy & Slate
    const primaryColor = [15, 23, 42]; // Slate 900 #0f172a
    const grayColor = [100, 116, 139]; // Slate 500 #64748b
    const lightGrayColor = [241, 245, 249]; // Slate 100 #f1f5f9

    // Header - Corporate Title banner
    doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.rect(0, 0, 210, 42, "F");

    // Logo Text & Branding
    doc.setFont("helvetica", "bold");
    doc.setFontSize(20);
    doc.setTextColor(255, 255, 255);
    doc.text("PT FAS TECHNOLOGY SOLUTIONS", 15, 18);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(203, 213, 225);
    doc.text("Graha Fas, Lantai 18, Menara Fas, Sudirman, Jakarta", 15, 24);
    doc.text("Email: finance@fastechnologies.id | Tel: +62 21 8890 1294", 15, 28);
    doc.text("Website: https://fastechnologies.id", 15, 32);

    // Invoice Title on Top Right
    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.setTextColor(14, 165, 233); // Sky Accent
    doc.text("INVOICE", 195, 18, { align: "right" });

    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(255, 255, 255);
    doc.text(`#${order.order_number}`, 195, 26, { align: "right" });

    doc.setFont("helvetica", "bold");
    doc.setTextColor(14, 165, 233);
    doc.text(`STATUS: ${order.status.toUpperCase()}`, 195, 32, { align: "right" });

    // Invoice Meta Info Section (Date, Client details, etc.)
    doc.setFillColor(lightGrayColor[0], lightGrayColor[1], lightGrayColor[2]);
    doc.rect(15, 52, 180, 26, "F");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.text("PELANGGAN / BILLED TO:", 20, 58);
    doc.text("DETAIL TRANSAKSI / TRANSACTION DETAIL:", 110, 58);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(9.5);
    doc.text(order.customer_name, 20, 63);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.text(order.user_email, 20, 68);
    
    const dateStr = new Date(order.created_at).toLocaleDateString(lang === "id" ? "id-ID" : "en-US", { 
      day: 'numeric', 
      month: 'long', 
      year: 'numeric' 
    });
    doc.text(`Tanggal / Date: ${dateStr}`, 110, 63);
    doc.text(`Metode Bayar / Payment: ${order.payment_method}`, 110, 68);

    // Table Headers
    let currentY = 88;
    doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.rect(15, currentY, 180, 8, "F");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(255, 255, 255);
    doc.text("Solusi / Deskripsi Produk", 20, currentY + 5.5);
    doc.text("Qty", 125, currentY + 5.5, { align: "center" });
    doc.text("Harga Satuan", 155, currentY + 5.5, { align: "right" });
    doc.text("Total", 190, currentY + 5.5, { align: "right" });

    // Table Rows
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    
    order.items.forEach((item, idx) => {
      currentY += 8;
      // Zebra rows
      if (idx % 2 === 1) {
        doc.setFillColor(lightGrayColor[0], lightGrayColor[1], lightGrayColor[2]);
        doc.rect(15, currentY, 180, 8, "F");
      }
      doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      const nameStr = lang === "id" ? item.product_name.id : item.product_name.en;
      doc.text(nameStr, 20, currentY + 5.5);
      doc.text(item.quantity.toString(), 125, currentY + 5.5, { align: "center" });
      
      doc.text(formatPrice(item.price), 155, currentY + 5.5, { align: "right" });
      doc.text(formatPrice(item.price * item.quantity), 190, currentY + 5.5, { align: "right" });
    });

    // Draw bottom border of table
    currentY += 8;
    doc.setDrawColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.line(15, currentY, 195, currentY);

    // Grand Total Block
    currentY += 5;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text("Total Pembayaran (Grand Total):", 125, currentY + 5, { align: "right" });
    doc.setFontSize(11);
    doc.setTextColor(14, 165, 233); // Accent color
    doc.text(formatPrice(order.total), 190, currentY + 5, { align: "right" });

    // License keys block if any
    if (order.licenses && order.licenses.length > 0) {
      currentY += 15;
      doc.setFillColor(240, 253, 250); // Emerald 50 #f0fdfa
      doc.setDrawColor(16, 185, 129); // Emerald 500
      doc.setLineWidth(0.3);
      doc.rect(15, currentY, 180, 12 + (order.licenses.length * 5.5), "FD");

      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.5);
      doc.setTextColor(6, 95, 70); // Emerald 800
      doc.text("KUNCI LISENSI RESMI TERBIT / ISSUED PRODUCT LICENSE KEYS:", 20, currentY + 5.5);

      doc.setFont("helvetica", "bold");
      doc.setFontSize(8);
      doc.setTextColor(5, 150, 105); // Emerald 600
      order.licenses.forEach((lic, lIdx) => {
        doc.text(`[Key ${lIdx + 1}]  ${lic}`, 22, currentY + 11.5 + (lIdx * 5.5));
      });
    }

    // Terms and signatures
    currentY = Math.max(currentY + (order.licenses && order.licenses.length > 0 ? (order.licenses.length * 6) + 15 : 25), 185);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(grayColor[0], grayColor[1], grayColor[2]);
    doc.text("Syarat & Ketentuan / Terms & Conditions:", 15, currentY);
    doc.text("1. Bukti pembayaran ini sah dan diproses secara otomatis oleh sistem keuangan PT Fas Technology Solutions.", 15, currentY + 4);
    doc.text("2. Simpan lisensi software Anda dengan aman. Hubungi support@fastechnologies.id untuk bantuan teknis.", 15, currentY + 8);

    // Stamp / Signature Block
    doc.setFont("helvetica", "bold");
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.setFontSize(8.5);
    doc.text("Authorized Signature,", 150, currentY);
    
    // Simulated stamp visual
    const statusColor = (order.status === "Paid" || order.status === "Completed") ? [16, 185, 129] : [245, 158, 11]; // Green for Paid, Amber for Pending
    doc.setDrawColor(statusColor[0], statusColor[1], statusColor[2]);
    doc.setLineWidth(0.5);
    doc.rect(150, currentY + 3.5, 36, 11);
    doc.setFont("helvetica", "bolditalic");
    doc.setFontSize(8);
    doc.setTextColor(statusColor[0], statusColor[1], statusColor[2]);
    doc.text("PT FAS TECHNOLOGY SOLUTIONS", 152.5, currentY + 8);
    doc.text(order.status === "Paid" || order.status === "Completed" ? "PAID & VERIFIED" : "PENDING ORDER", 153.5, currentY + 11.5);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.text("Fas Finance Department", 150, currentY + 20);

    // Save the document
    doc.save(`invoice_fas_${order.order_number}.pdf`);
  };

  const updateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) {
        fetchOrders();
        setSelectedOrder(null);
        window.dispatchEvent(new Event("db-updated"));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteOrder = async (id: string) => {
    if (!confirm(lang === "id" ? "Hapus riwayat transaksi ini?" : "Are you sure you want to delete this transaction record?")) return;
    try {
      const res = await fetch(`/api/orders/${id}`, { method: "DELETE" });
      if (res.ok) {
        fetchOrders();
        window.dispatchEvent(new Event("db-updated"));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const formatPrice = (value: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0
    }).format(value);
  };

  return (
    <div className="space-y-6" id="cms-orders-tab-content">
      
      <div>
        <h3 className="font-display font-extrabold text-lg sm:text-xl text-brand-dark">
          {lang === "id" ? "Monitor & Manajemen Transaksi" : "E-commerce Orders Monitor"}
        </h3>
        <p className="text-xs text-gray-400">
          {lang === "id" ? "Lacak pembayaran lunas, rilis kunci lisensi otomatis, and kustomisasi status pesanan." : "Track sandbox invoices, update customer status, and retrieve license keys."}
        </p>
      </div>

      {loading ? (
        <div className="py-24 flex items-center justify-center">
          <span className="w-10 h-10 border-4 border-brand-accent border-t-transparent rounded-full animate-spin"></span>
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-white border border-blue-50 rounded-3xl p-12 text-center text-gray-500">
          <Receipt className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-base font-bold">{lang === "id" ? "Belum ada transaksi masuk" : "No transactions captured yet"}</p>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-blue-50 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-brand-light/45 border-b border-blue-50 text-gray-400 uppercase tracking-wider font-extrabold font-mono">
                  <th className="p-4">{lang === "id" ? "Invoice / Tanggal" : "Invoice No / Date"}</th>
                  <th className="p-4">{lang === "id" ? "Nama Pelanggan" : "Customer name"}</th>
                  <th className="p-4">{lang === "id" ? "Metode / Nominal" : "Method / Total"}</th>
                  <th className="p-4">{lang === "id" ? "Status" : "Status"}</th>
                  <th className="p-4 text-right">{lang === "id" ? "Aksi" : "Actions"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-blue-50 text-brand-dark font-medium">
                {orders.map((ord) => (
                  <tr key={ord.id} className="hover:bg-brand-light/20 transition-colors">
                    <td className="p-4 font-mono font-bold text-brand-accent">
                      <div className="space-y-0.5">
                        <div className="text-brand-dark">#{ord.order_number}</div>
                        <div className="text-gray-400 text-[10px]">{new Date(ord.created_at).toLocaleDateString()}</div>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="space-y-0.5">
                        <div className="font-extrabold">{ord.customer_name}</div>
                        <div className="text-gray-400 text-[10px]">{ord.user_email}</div>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="space-y-0.5">
                        <div className="font-mono font-bold text-brand-dark">{formatPrice(ord.total)}</div>
                        <div className="text-gray-400 text-[10px]">{ord.payment_method}</div>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className={`inline-block text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                        ord.status === "Completed" || ord.status === "Paid"
                          ? "bg-emerald-500/10 text-emerald-600"
                          : ord.status === "Cancelled"
                          ? "bg-rose-500/10 text-rose-600"
                          : "bg-amber-500/10 text-amber-600"
                      }`}>
                        {ord.status}
                      </span>
                    </td>
                    <td className="p-4 text-right space-x-2">
                      <button
                        onClick={() => downloadInvoicePDF(ord)}
                        className="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-500 text-emerald-600 hover:text-white transition-all inline-flex items-center justify-center"
                        title={lang === "id" ? "Unduh Invoice PDF" : "Download PDF Invoice"}
                      >
                        <FileDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setSelectedOrder(ord)}
                        className="p-1.5 rounded-lg bg-blue-50 hover:bg-brand-accent text-brand-navy hover:text-brand-dark transition-all inline-flex items-center justify-center"
                        title="View Details"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteOrder(ord.id)}
                        className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-500 text-rose-500 hover:text-white transition-all inline-flex items-center justify-center"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* --- INVOICE LOOKUP DIALOG MODAL --- */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-brand-dark/50 backdrop-blur-sm" onClick={() => setSelectedOrder(null)} />

          <div className="bg-white rounded-[2rem] w-full max-w-lg overflow-hidden shadow-2xl border border-blue-50 relative z-10 flex flex-col max-h-[90vh]" id="order-invoice-details-modal">
            <div className="p-6 border-b border-blue-50 flex items-center justify-between bg-brand-light/35">
              <h4 className="font-display font-extrabold text-base sm:text-lg text-brand-dark flex items-center gap-2">
                <Receipt className="w-5 h-5 text-brand-accent" />
                <span>Invoice #{selectedOrder.order_number}</span>
              </h4>
              <button onClick={() => setSelectedOrder(null)} className="p-1 rounded-full hover:bg-blue-100 text-gray-400 hover:text-brand-dark transition">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto flex-1 space-y-6 text-xs sm:text-sm">
              
              {/* Customer summary */}
              <div className="grid grid-cols-2 gap-4 border-b border-blue-50 pb-4">
                <div>
                  <span className="text-gray-400 uppercase font-bold text-[10px] tracking-wider block">{lang === "id" ? "Pelanggan" : "Customer"}</span>
                  <strong className="text-brand-dark text-sm">{selectedOrder.customer_name}</strong>
                  <div className="text-gray-500 text-xs mt-0.5">{selectedOrder.user_email}</div>
                </div>
                <div className="text-right">
                  <span className="text-gray-400 uppercase font-bold text-[10px] tracking-wider block">{lang === "id" ? "Ubah Status Pesanan" : "Modify Status"}</span>
                  <select
                    value={selectedOrder.status}
                    onChange={(e) => updateOrderStatus(selectedOrder.id, e.target.value)}
                    className="mt-1 px-3 py-1.5 rounded-lg border border-blue-100 focus:outline-none focus:border-brand-accent bg-white text-xs font-bold font-sans text-brand-navy cursor-pointer"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Paid">Paid (Otorisasi Lunas)</option>
                    <option value="Completed">Completed</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
              </div>

              {/* Items Table */}
              <div className="space-y-2">
                <h5 className="font-display font-extrabold text-brand-dark text-xs uppercase tracking-wider">{lang === "id" ? "Solusi yang Dibeli" : "Purchased items"}</h5>
                <div className="divide-y divide-blue-50 border-y border-blue-50/50">
                  {selectedOrder.items.map((item, idx) => (
                    <div key={idx} className="py-2.5 flex justify-between gap-4 text-xs font-medium">
                      <div className="space-y-0.5">
                        <div className="text-brand-dark font-bold">{lang === "id" ? item.product_name.id : item.product_name.en}</div>
                        <div className="text-gray-400 font-mono">{item.quantity} x {formatPrice(item.price)}</div>
                      </div>
                      <div className="font-mono text-brand-dark font-extrabold text-right pt-1">{formatPrice(item.price * item.quantity)}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Total Summary */}
              <div className="bg-brand-light/35 border border-blue-50/50 rounded-xl p-4 flex justify-between items-center">
                <span className="text-gray-500 font-bold">{lang === "id" ? "Total Dana" : "Grand Total"}</span>
                <span className="font-display text-lg font-black text-brand-dark">{formatPrice(selectedOrder.total)}</span>
              </div>

              {/* Licenses Keys Details */}
              {selectedOrder.licenses && selectedOrder.licenses.length > 0 && (
                <div className="space-y-2 bg-emerald-500/5 border border-emerald-100 p-4 rounded-xl">
                  <h5 className="text-xs font-bold text-emerald-800 flex items-center gap-1.5 font-mono">
                    <Key className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{lang === "id" ? "Kunci Lisensi Terbit" : "Issued Product License Keys"} ({selectedOrder.licenses.length})</span>
                  </h5>
                  <div className="space-y-1">
                    {selectedOrder.licenses.map((lic, i) => (
                      <code key={i} className="block bg-white border border-emerald-100 p-2 rounded-lg text-xs font-mono font-bold text-emerald-600 select-all shadow-sm">
                        {lic}
                      </code>
                    ))}
                  </div>
                </div>
              )}

            </div>

            {/* Modal Actions Footer with Download PDF button */}
            <div className="p-6 border-t border-blue-50 bg-brand-light/25 flex gap-3 shrink-0">
              <button
                onClick={() => downloadInvoicePDF(selectedOrder)}
                className="flex-1 bg-brand-navy hover:bg-brand-dark text-white py-2.5 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-all active:scale-95 cursor-pointer"
              >
                <FileDown className="w-4 h-4 text-brand-accent" />
                <span>{lang === "id" ? "Unduh PDF Invoice" : "Download PDF Invoice"}</span>
              </button>
              <button
                onClick={() => setSelectedOrder(null)}
                className="bg-gray-100 hover:bg-gray-200 text-gray-700 py-2.5 px-4 rounded-xl font-bold text-xs transition active:scale-95 cursor-pointer"
              >
                {lang === "id" ? "Tutup" : "Close"}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
