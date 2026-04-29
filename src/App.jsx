import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import {
  Plus, Search, Download, ChevronLeft, ChevronRight, X, Check,
  AlertCircle, PieChart, TrendingUp, TrendingDown, Trash2, Edit2,
  ToggleLeft, ToggleRight, FileSpreadsheet, FileText, LogOut, User
} from "lucide-react";
import { supabase } from "./supabaseClient";

const CATEGORIES = [
  { id: "tech",      label: "Teknoloji",  color: "#3B82F6", bg: "bg-blue-500/15",   text: "text-blue-400",   border: "border-blue-500/30" },
  { id: "home",      label: "Ev Sabit",   color: "#22C55E", bg: "bg-green-500/15",  text: "text-green-400",  border: "border-green-500/30" },
  { id: "car",       label: "Araba",      color: "#EAB308", bg: "bg-yellow-500/15", text: "text-yellow-400", border: "border-yellow-500/30" },
  { id: "clothing",  label: "Giyim",      color: "#EC4899", bg: "bg-pink-500/15",   text: "text-pink-400",   border: "border-pink-500/30" },
  { id: "platform",  label: "Platform",   color: "#A855F7", bg: "bg-purple-500/15", text: "text-purple-400", border: "border-purple-500/30" },
  { id: "insurance", label: "Sigorta",    color: "#EF4444", bg: "bg-red-500/15",    text: "text-red-400",    border: "border-red-500/30" },
  { id: "other",     label: "Diğer",      color: "#6B7280", bg: "bg-gray-500/15",   text: "text-gray-400",   border: "border-gray-500/30" },
];

const MONTHS_TR = ["Ocak","Şubat","Mart","Nisan","Mayıs","Haziran","Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"];
const getCat = (id) => CATEGORIES.find(c => c.id === id) || CATEGORIES[6];
const fmt = (n) => new Intl.NumberFormat("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);
const monthKey = (y, m) => `${y}-${String(m + 1).padStart(2, "0")}`;
const today = new Date();

const generateInstallments = (expense) => {
  const start = new Date(expense.startDate);
  const startY = start.getFullYear(), startM = start.getMonth();
  if (expense.recurring) {
    return Array.from({ length: 12 }, (_, i) => {
      const d = new Date(startY, startM + i, 1);
      return { key: monthKey(d.getFullYear(), d.getMonth()), index: i + 1, total: 12, amount: expense.amount };
    });
  }
  if (expense.installmentCount && parseInt(expense.installmentCount) > 1) {
    const total = parseInt(expense.installmentCount);
    return Array.from({ length: total }, (_, i) => {
      const d = new Date(startY, startM + i, 1);
      return { key: monthKey(d.getFullYear(), d.getMonth()), index: i + 1, total, amount: expense.amount / total };
    });
  }
  if (expense.endDate && expense.endDate !== expense.startDate) {
    const end = new Date(expense.endDate);
    const total = Math.max(1, (end.getFullYear() - startY) * 12 + (end.getMonth() - startM) + 1);
    return Array.from({ length: total }, (_, i) => {
      const d = new Date(startY, startM + i, 1);
      return { key: monthKey(d.getFullYear(), d.getMonth()), index: i + 1, total, amount: expense.amount / total };
    });
  }
  return [{ key: monthKey(startY, startM), index: 1, total: 1, amount: expense.amount }];
};

function MiniPie({ data }) {
  const [hovered, setHovered] = useState(null);
  if (!data.length) return <div className="w-36 h-36 rounded-full bg-white/5 flex items-center justify-center text-white/20 text-xs">Veri yok</div>;
  const total = data.reduce((s, d) => s + d.value, 0);
  let cum = -Math.PI / 2;
  const slices = data.map((d, i) => {
    const angle = (d.value / total) * 2 * Math.PI;
    const x1 = 50 + 45 * Math.cos(cum), y1 = 50 + 45 * Math.sin(cum);
    cum += angle;
    const x2 = 50 + 45 * Math.cos(cum), y2 = 50 + 45 * Math.sin(cum);
    return { path: `M50,50 L${x1},${y1} A45,45 0 ${angle > Math.PI ? 1 : 0},1 ${x2},${y2} Z`, color: d.color, label: d.label, pct: Math.round(d.value / total * 100) };
  });
  return (
    <svg viewBox="0 0 100 100" className="w-36 h-36 flex-shrink-0">
      {slices.map((s, i) => (
        <path key={i} d={s.path} fill={s.color} opacity={hovered === null || hovered === i ? 0.9 : 0.3}
          style={{ transition: "opacity 0.15s", cursor: "pointer" }}
          onMouseEnter={() => setHovered(i)} onMouseLeave={() => setHovered(null)} />
      ))}
      <circle cx="50" cy="50" r="22" fill="#111827" />
      {hovered !== null
        ? <><text x="50" y="47" textAnchor="middle" fontSize="8" fill="white" fontWeight="700">{slices[hovered].pct}%</text>
            <text x="50" y="57" textAnchor="middle" fontSize="4.5" fill="rgba(255,255,255,0.45)">{slices[hovered].label}</text></>
        : <text x="50" y="53" textAnchor="middle" fontSize="5.5" fill="rgba(255,255,255,0.18)">hover</text>}
    </svg>
  );
}

function ExportModal({ expenses, paid, onClose }) {
  const [selYear, setSelYear] = useState(today.getFullYear());
  const [selMonth, setSelMonth] = useState(today.getMonth());
  const [exporting, setExporting] = useState(false);
  const key = monthKey(selYear, selMonth);
  const monthItems = useMemo(() => {
    const items = [];
    expenses.forEach(exp => { const m = generateInstallments(exp).find(i => i.key === key); if (m) items.push({ exp, inst: m }); });
    return items;
  }, [expenses, key]);
  const totalAmt = monthItems.reduce((s, { inst }) => s + inst.amount, 0);

  const loadScript = (src) => new Promise((res) => {
    if (document.querySelector(`script[src="${src}"]`)) { res(); return; }
    const s = document.createElement("script"); s.src = src; s.onload = res; document.head.appendChild(s);
  });

  const doXLSX = async () => {
    setExporting(true);
    try {
      await loadScript("https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js");
      const ws = window.XLSX.utils.aoa_to_sheet([
        [`Ödeme Takip Raporu — ${MONTHS_TR[selMonth]} ${selYear}`],
        ["Kategori", "Gider Adı", "Taksit", "Harcama Miktarı (₺)"],
        ...monthItems.map(({ exp, inst }) => [getCat(exp.category).label, exp.name, exp.recurring ? "Sabit" : inst.total > 1 ? `${inst.index}/${inst.total}` : "-", parseFloat(inst.amount.toFixed(2))]),
        ["", "TOPLAM", "", parseFloat(totalAmt.toFixed(2))],
      ]);
      ws["!cols"] = [{ wch: 14 }, { wch: 28 }, { wch: 10 }, { wch: 22 }];
      const wb = window.XLSX.utils.book_new();
      window.XLSX.utils.book_append_sheet(wb, ws, "Rapor");
      window.XLSX.writeFile(wb, `odeme-takip-${key}.xlsx`);
    } catch (e) { alert("Hata: " + e.message); }
    setExporting(false);
  };

  const doPDF = async () => {
    setExporting(true);
    try {
      await loadScript("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js");
      await loadScript("https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js");
      const { jsPDF } = window.jspdf;
      const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      doc.setFillColor(13, 17, 28); doc.rect(0, 0, 210, 297, "F");
      doc.setTextColor(255,255,255); doc.setFontSize(16); doc.setFont("helvetica","bold");
      doc.text("Odeme Takip Raporu", 14, 20);
      doc.setFontSize(11); doc.setTextColor(148,163,184); doc.setFont("helvetica","normal");
      doc.text(`${MONTHS_TR[selMonth]} ${selYear}`, 14, 28);
      doc.autoTable({
        head: [["Kategori","Gider Adi","Taksit","Harcama (TL)"]],
        body: [...monthItems.map(({ exp, inst }) => [getCat(exp.category).label, exp.name, exp.recurring ? "Sabit" : inst.total > 1 ? `${inst.index}/${inst.total}` : "-", fmt(inst.amount)]), ["","TOPLAM","",fmt(totalAmt)]],
        startY: 35,
        styles: { fillColor: [17,24,39], textColor: [203,213,225], fontSize: 9, cellPadding: 4 },
        headStyles: { fillColor: [30,41,59], textColor: [255,255,255], fontStyle: "bold" },
        alternateRowStyles: { fillColor: [22,28,43] },
        margin: { left: 14, right: 14 },
      });
      doc.save(`odeme-takip-${key}.pdf`);
    } catch (e) { alert("Hata: " + e.message); }
    setExporting(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.75)", backdropFilter: "blur(10px)" }} onClick={onClose}>
      <div className="w-full max-w-sm rounded-2xl border border-white/10 shadow-2xl" style={{ background: "linear-gradient(135deg,#1a1f2e,#111827)" }} onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between p-5 border-b border-white/10">
          <h2 className="text-white font-semibold">Dışa Aktar</h2>
          <button onClick={onClose} className="text-white/40 hover:text-white"><X size={18} /></button>
        </div>
        <div className="p-5 space-y-4">
          <div>
            <label className="text-white/50 text-xs font-medium mb-2 block">Ay Seçimi</label>
            <div className="grid grid-cols-2 gap-2">
              <select value={selMonth} onChange={e => setSelMonth(parseInt(e.target.value))} className="rounded-xl px-3 py-2.5 bg-white/5 border border-white/10 text-white text-sm focus:outline-none" style={{ colorScheme: "dark" }}>
                {MONTHS_TR.map((m, i) => <option key={i} value={i}>{m}</option>)}
              </select>
              <select value={selYear} onChange={e => setSelYear(parseInt(e.target.value))} className="rounded-xl px-3 py-2.5 bg-white/5 border border-white/10 text-white text-sm focus:outline-none" style={{ colorScheme: "dark" }}>
                {[today.getFullYear()-1, today.getFullYear(), today.getFullYear()+1].map(y => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
          </div>
          <div className="rounded-xl px-4 py-3 bg-white/5 border border-white/10">
            <p className="text-white/40 text-xs mb-1">{MONTHS_TR[selMonth]} {selYear}</p>
            <p className="text-white font-semibold">{monthItems.length} gider — {fmt(totalAmt)} ₺</p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <button onClick={doXLSX} disabled={exporting || !monthItems.length} className="flex flex-col items-center gap-2 rounded-xl py-4 border border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/20 transition-all disabled:opacity-40 disabled:cursor-not-allowed">
              <FileSpreadsheet size={22} className="text-emerald-400" />
              <span className="text-emerald-300 text-xs font-semibold">Excel (.xlsx)</span>
            </button>
            <button onClick={doPDF} disabled={exporting || !monthItems.length} className="flex flex-col items-center gap-2 rounded-xl py-4 border border-red-500/30 bg-red-500/10 hover:bg-red-500/20 transition-all disabled:opacity-40 disabled:cursor-not-allowed">
              <FileText size={22} className="text-red-400" />
              <span className="text-red-300 text-xs font-semibold">PDF</span>
            </button>
          </div>
          {exporting && <p className="text-center text-white/40 text-xs animate-pulse">Hazırlanıyor...</p>}
          {!monthItems.length && <p className="text-center text-orange-400/70 text-xs">Bu ayda gider bulunamadı.</p>}
        </div>
      </div>
    </div>
  );
}

function ExpenseModal({ initial, onSave, onClose }) {
  const [form, setForm] = useState(() => initial?.id
    ? { ...initial, amount: String(initial.amount), installmentCount: initial.installmentCount ? String(initial.installmentCount) : "" }
    : { id: null, name: "", amount: "", startDate: "", endDate: "", category: "tech", recurring: false, installmentCount: "" }
  );
  const [errors, setErrors] = useState({});
  const set = (k, v) => { setForm(f => ({ ...f, [k]: v })); setErrors(e => ({ ...e, [k]: false })); };
  const toggleRecurring = () => setForm(f => ({ ...f, recurring: !f.recurring, installmentCount: "", endDate: "" }));
  const setInstallment = (v) => setForm(f => ({ ...f, installmentCount: v, endDate: "", recurring: false }));

  const preview = useMemo(() => {
    const amt = parseFloat(form.amount);
    if (!amt || amt <= 0) return null;
    if (form.recurring) return { perMonth: amt, label: "12 ay sabit — bölünmez" };
    const ic = parseInt(form.installmentCount);
    if (ic > 1) return { perMonth: amt / ic, label: `${ic} taksit` };
    if (form.endDate && form.startDate && form.endDate > form.startDate) {
      const s = new Date(form.startDate), en = new Date(form.endDate);
      const months = (en.getFullYear() - s.getFullYear()) * 12 + (en.getMonth() - s.getMonth()) + 1;
      if (months > 1) return { perMonth: amt / months, label: `${months} ay` };
    }
    return null;
  }, [form.amount, form.recurring, form.installmentCount, form.endDate, form.startDate]);

  const handleSave = (e) => {
    e.stopPropagation();
    const errs = {};
    if (!form.name.trim()) errs.name = true;
    if (!form.amount || isNaN(parseFloat(form.amount)) || parseFloat(form.amount) <= 0) errs.amount = true;
    if (!form.startDate) errs.startDate = true;
    const ic = parseInt(form.installmentCount);
    if (form.installmentCount && (isNaN(ic) || ic < 1)) errs.installmentCount = true;
    if (Object.keys(errs).length) { setErrors(errs); return; }
    onSave({ ...form, id: form.id || Date.now(), name: form.name.trim(), amount: parseFloat(form.amount), installmentCount: (form.installmentCount && ic > 1) ? ic : null, endDate: (!form.recurring && !(form.installmentCount && ic > 1) && form.endDate) ? form.endDate : form.startDate });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.75)", backdropFilter: "blur(10px)" }} onClick={onClose}>
      <div className="w-full max-w-md rounded-2xl border border-white/10 shadow-2xl max-h-[92vh] overflow-y-auto" style={{ background: "linear-gradient(135deg,#1a1f2e,#111827)" }} onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between p-5 border-b border-white/10 sticky top-0 z-10" style={{ background: "linear-gradient(135deg,#1a1f2e,#111827)" }}>
          <h2 className="text-white font-semibold text-lg">{form.id ? "Gideri Düzenle" : "Yeni Gider Ekle"}</h2>
          <button onClick={onClose} className="text-white/40 hover:text-white"><X size={20} /></button>
        </div>
        <div className="p-5 space-y-4">
          <div>
            <label className="text-white/50 text-xs font-medium mb-1 block">Gider Adı</label>
            <input value={form.name} onChange={e => set("name", e.target.value)} placeholder="örn. Netflix, Kira..."
              className={`w-full rounded-xl px-4 py-2.5 bg-white/5 border text-white placeholder-white/20 text-sm focus:outline-none ${errors.name ? "border-red-500/70" : "border-white/10 focus:border-white/30"}`} />
            {errors.name && <p className="text-red-400 text-xs mt-1">Gider adı zorunludur</p>}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-white/50 text-xs font-medium mb-1 block">Toplam Miktar (₺)</label>
              <input type="number" min="0" step="0.01" value={form.amount} onChange={e => set("amount", e.target.value)} placeholder="0.00"
                className={`w-full rounded-xl px-4 py-2.5 bg-white/5 border text-white placeholder-white/20 text-sm focus:outline-none ${errors.amount ? "border-red-500/70" : "border-white/10 focus:border-white/30"}`} />
              {errors.amount && <p className="text-red-400 text-xs mt-1">Geçerli miktar giriniz</p>}
            </div>
            <div>
              <label className={`text-xs font-medium mb-1 block ${form.recurring ? "text-white/20" : "text-white/50"}`}>Taksit Sayısı <span className="text-white/20">(opsiyonel)</span></label>
              <input type="number" min="1" max="120" value={form.installmentCount} onChange={e => setInstallment(e.target.value)} disabled={form.recurring} placeholder="örn. 4, 12..."
                className={`w-full rounded-xl px-4 py-2.5 bg-white/5 border text-white placeholder-white/20 text-sm focus:outline-none ${form.recurring ? "opacity-25 cursor-not-allowed" : ""} ${errors.installmentCount ? "border-red-500/70" : "border-white/10 focus:border-white/30"}`} />
            </div>
          </div>
          {preview && (
            <div className={`rounded-xl px-4 py-3 border flex items-center justify-between gap-3 ${form.recurring ? "border-blue-500/25 bg-blue-500/10" : "border-purple-500/25 bg-purple-500/10"}`}>
              <div>
                <p className={`text-xs ${form.recurring ? "text-blue-300/70" : "text-purple-300/70"}`}>{preview.label}</p>
                <p className={`text-xs mt-0.5 ${form.recurring ? "text-blue-200/60" : "text-purple-200/60"}`}>{form.recurring ? "Her ay aynı tutar ödenir" : "Aylık taksit tutarı:"}</p>
              </div>
              <span className={`text-lg font-bold flex-shrink-0 ${form.recurring ? "text-blue-100" : "text-purple-100"}`} style={{ fontFamily: "monospace" }}>{fmt(preview.perMonth)} ₺</span>
            </div>
          )}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-white/50 text-xs font-medium mb-1 block">Başlangıç Tarihi</label>
              <input type="date" value={form.startDate} onChange={e => set("startDate", e.target.value)}
                className={`w-full rounded-xl px-3 py-2.5 bg-white/5 border text-white text-sm focus:outline-none ${errors.startDate ? "border-red-500/70" : "border-white/10 focus:border-white/30"}`} style={{ colorScheme: "dark" }} />
              {errors.startDate && <p className="text-red-400 text-xs mt-1">Tarih seçiniz</p>}
            </div>
            <div>
              <label className={`text-xs font-medium mb-1 block ${(form.recurring || form.installmentCount) ? "text-white/20" : "text-white/50"}`}>Bitiş Tarihi <span className="text-white/20">(opsiyonel)</span></label>
              <input type="date" value={form.endDate} onChange={e => set("endDate", e.target.value)} disabled={!!form.recurring || !!form.installmentCount}
                className={`w-full rounded-xl px-3 py-2.5 bg-white/5 border border-white/10 text-white text-sm focus:outline-none ${(form.recurring || form.installmentCount) ? "opacity-25 cursor-not-allowed" : ""}`} style={{ colorScheme: "dark" }} />
            </div>
          </div>
          <div>
            <label className="text-white/50 text-xs font-medium mb-2 block">Kategori</label>
            <div className="grid grid-cols-4 gap-2">
              {CATEGORIES.map(cat => (
                <button key={cat.id} onClick={() => set("category", cat.id)}
                  className={`rounded-xl py-2 px-1 text-xs font-medium border transition-all ${form.category === cat.id ? `${cat.bg} ${cat.text} ${cat.border}` : "bg-white/5 text-white/40 border-white/5 hover:bg-white/10"}`}>{cat.label}</button>
              ))}
            </div>
          </div>
          <div className={`flex items-center justify-between p-3 rounded-xl border transition-all ${form.recurring ? "border-blue-500/30 bg-blue-500/10" : "border-white/5 bg-white/[0.02]"}`}>
            <div>
              <p className="text-white text-sm font-medium">Sabit Tutarlı Ödeme</p>
              <p className="text-white/30 text-xs mt-0.5">Her ay tam tutar — 12 ay boyunca</p>
            </div>
            <button onClick={toggleRecurring} className="flex-shrink-0 ml-3">
              {form.recurring ? <ToggleRight size={34} className="text-blue-400" /> : <ToggleLeft size={34} className="text-white/20" />}
            </button>
          </div>
        </div>
        <div className="p-5 pt-0 flex gap-3">
          <button onClick={onClose} className="flex-1 rounded-xl py-2.5 border border-white/10 text-white/50 text-sm hover:bg-white/5">İptal</button>
          <button onClick={handleSave} className="flex-1 rounded-xl py-2.5 text-white text-sm font-medium hover:scale-[1.02] active:scale-95" style={{ background: "linear-gradient(135deg,#3B82F6,#8B5CF6)" }}>Kaydet</button>
        </div>
      </div>
    </div>
  );
}

function LoginScreen() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const signInGoogle = async () => {
    setLoading(true); setError("");
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin },
    });
    if (error) { setError(error.message); setLoading(false); }
  };
  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: "linear-gradient(160deg,#0d111c 0%,#111827 60%,#0f172a 100%)" }}>
      <div className="w-full max-w-sm">
        <div className="text-center mb-10">
          <div className="w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center text-white text-3xl font-bold" style={{ background: "linear-gradient(135deg,#3B82F6,#8B5CF6)" }}>₺</div>
          <h1 className="text-white text-2xl font-bold">Ödeme Takip Sistemi</h1>
          <p className="text-white/40 text-sm mt-2">Akıllı Bütçe Yönetimi</p>
        </div>
        <div className="rounded-2xl border border-white/10 p-6" style={{ background: "linear-gradient(135deg,#1a1f2e,#111827)" }}>
          <p className="text-white/50 text-sm text-center mb-6">Verilerinize her cihazdan erişmek için giriş yapın</p>
          <button onClick={signInGoogle} disabled={loading}
            className="w-full flex items-center justify-center gap-3 rounded-xl py-3.5 px-4 bg-white hover:bg-gray-50 transition-all active:scale-95 disabled:opacity-60">
            {loading
              ? <div className="w-5 h-5 rounded-full border-2 border-gray-300 border-t-gray-700 animate-spin" />
              : <svg width="20" height="20" viewBox="0 0 48 48">
                  <path fill="#FFC107" d="M43.6 20H24v8h11.3C33.6 33.1 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.8 1.1 7.9 3l5.7-5.7C34.1 6.5 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20c11 0 19.7-8 19.7-20 0-1.3-.1-2.7-.1-4z"/>
                  <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.5 16 19 13 24 13c3 0 5.8 1.1 7.9 3l5.7-5.7C34.1 6.5 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/>
                  <path fill="#4CAF50" d="M24 44c5.2 0 9.9-1.9 13.5-5l-6.2-5.2C29.4 35.6 26.8 36.5 24 36.5c-5.2 0-9.6-3.5-11.1-8.2l-6.5 5C9.5 40.3 16.2 44 24 44z"/>
                  <path fill="#1976D2" d="M43.6 20H24v8h11.3c-.8 2.3-2.3 4.3-4.3 5.8l6.2 5.2C40.8 35.5 44 30.2 44 24c0-1.3-.1-2.7-.4-4z"/>
                </svg>}
            <span className="text-gray-800 font-semibold">{loading ? "Yönlendiriliyor..." : "Google ile Giriş Yap"}</span>
          </button>
          {error && <p className="text-red-400 text-xs text-center mt-3 bg-red-500/10 rounded-lg py-2 px-3">{error}</p>}
          <p className="text-white/20 text-xs text-center mt-5">Verileriniz Supabase ile güvenli şekilde saklanır</p>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [session, setSession] = useState(undefined);
  const [expenses, setExpenses] = useState([]);
  const [paid, setPaid] = useState({});
  const [dataLoading, setDataLoading] = useState(false);
  const [curYear, setCurYear] = useState(today.getFullYear());
  const [curMonth, setCurMonth] = useState(today.getMonth());
  const [search, setSearch] = useState("");
  const [filterCat, setFilterCat] = useState("all");
  const [modal, setModal] = useState(null);
  const [exportOpen, setExportOpen] = useState(false);
  const [showDash, setShowDash] = useState(false);
  const saveTimer = useRef(null);
  const expensesRef = useRef(expenses);
  const paidRef = useRef(paid);
  expensesRef.current = expenses;
  paidRef.current = paid;

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session ?? null));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, s) => setSession(s ?? null));
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session?.user) return;
    setDataLoading(true);
    const uid = session.user.id;
    Promise.all([
      supabase.from("expenses").select("data").eq("user_id", uid).maybeSingle(),
      supabase.from("paid_state").select("data").eq("user_id", uid).maybeSingle(),
    ]).then(([expRes, paidRes]) => {
      setExpenses(expRes.data?.data || []);
      setPaid(paidRes.data?.data || {});
      setDataLoading(false);
    });
  }, [session?.user?.id]);

  const scheduleSave = useCallback(() => {
    if (!session?.user) return;
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(async () => {
      const uid = session.user.id;
      const numId = Math.abs(uid.split("").reduce((a, c) => ((a << 5) - a) + c.charCodeAt(0), 0)) % 9007199254740991;
      await supabase.from("expenses").upsert({ id: numId, user_id: uid, data: expensesRef.current, updated_at: new Date().toISOString() }, { onConflict: "user_id" });
      await supabase.from("paid_state").upsert({ user_id: uid, data: paidRef.current, updated_at: new Date().toISOString() }, { onConflict: "user_id" });
    }, 1200);
  }, [session?.user?.id]);

  const updateExpenses = (fn) => { setExpenses(prev => { const next = fn(prev); expensesRef.current = next; scheduleSave(); return next; }); };
  const updatePaid = (fn) => { setPaid(prev => { const next = fn(prev); paidRef.current = next; scheduleSave(); return next; }); };

  const key = monthKey(curYear, curMonth);
  const monthItems = useMemo(() => {
    const items = [];
    expenses.forEach(exp => { const m = generateInstallments(exp).find(i => i.key === key); if (m) items.push({ exp, inst: m }); });
    return items;
  }, [expenses, key]);

  const filtered = useMemo(() => monthItems.filter(({ exp }) =>
    exp.name.toLowerCase().includes(search.toLowerCase()) && (filterCat === "all" || exp.category === filterCat)
  ), [monthItems, search, filterCat]);

  const totalMonth = monthItems.reduce((s, { inst }) => s + inst.amount, 0);
  const paidAmount = monthItems.reduce((s, { exp, inst }) => paid[`${exp.id}-${key}`] ? s + inst.amount : s, 0);
  const remaining = totalMonth - paidAmount;

  const prevKey = (() => { const d = new Date(curYear, curMonth - 1, 1); return monthKey(d.getFullYear(), d.getMonth()); })();
  const prevTotal = useMemo(() => { let s = 0; expenses.forEach(exp => { const m = generateInstallments(exp).find(i => i.key === prevKey); if (m) s += m.amount; }); return s; }, [expenses, prevKey]);
  const changePct = prevTotal ? ((totalMonth - prevTotal) / prevTotal * 100).toFixed(1) : null;

  const pieData = useMemo(() => {
    const map = {};
    monthItems.forEach(({ exp, inst }) => { map[exp.category] = (map[exp.category] || 0) + inst.amount; });
    return Object.entries(map).map(([id, value]) => ({ ...getCat(id), value, pct: totalMonth > 0 ? Math.round(value / totalMonth * 100) : 0 })).sort((a, b) => b.value - a.value);
  }, [monthItems, totalMonth]);

  const navigate = (dir) => { const d = new Date(curYear, curMonth + dir, 1); setCurYear(d.getFullYear()); setCurMonth(d.getMonth()); };
  const togglePaid = (expId) => updatePaid(p => ({ ...p, [`${expId}-${key}`]: !p[`${expId}-${key}`] }));
  const deleteExpense = (id) => updateExpenses(e => e.filter(x => x.id !== id));
  const handleSave = (exp) => { updateExpenses(prev => prev.find(e => e.id === exp.id) ? prev.map(e => e.id === exp.id ? exp : e) : [...prev, exp]); setModal(null); };
  const isOverdue = (exp) => { if (paid[`${exp.id}-${key}`]) return false; const now = new Date(); return new Date(exp.startDate) < now && curYear === now.getFullYear() && curMonth === now.getMonth(); };

  if (session === undefined) return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-3" style={{ background: "#0d111c" }}>
      <div className="w-10 h-10 rounded-full border-2 border-white/10 border-t-blue-400 animate-spin" />
      <p className="text-white/30 text-sm">Yükleniyor...</p>
    </div>
  );

  if (!session) return <LoginScreen />;

  return (
    <div className="min-h-screen text-white pb-28" style={{ background: "linear-gradient(160deg,#0d111c 0%,#111827 60%,#0f172a 100%)" }}>
      <div className="sticky top-0 z-40 border-b border-white/5" style={{ background: "rgba(13,17,28,0.93)", backdropFilter: "blur(20px)" }}>
        <div className="max-w-2xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h1 className="text-white font-semibold text-lg tracking-tight">Ödeme Takip Sistemi</h1>
              <p className="text-white/30 text-xs">Akıllı Bütçe Yönetimi</p>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => setShowDash(!showDash)} className={`rounded-xl px-3 py-2 text-xs font-medium border transition-all ${showDash ? "bg-blue-500/20 text-blue-400 border-blue-500/30" : "bg-white/5 text-white/40 border-white/10 hover:bg-white/10"}`}>
                <PieChart size={14} className="inline mr-1" />Panel
              </button>
              <button onClick={() => setExportOpen(true)} className="rounded-xl px-3 py-2 text-xs font-medium bg-white/5 border border-white/10 text-white/50 hover:bg-emerald-500/15 hover:text-emerald-400 hover:border-emerald-500/30 transition-all flex items-center gap-1">
                <Download size={14} />Dışa Aktar
              </button>
              <button onClick={() => setModal("new")} className="rounded-xl px-3 py-2 text-xs font-semibold text-white flex items-center gap-1 transition-all hover:scale-105 active:scale-95" style={{ background: "linear-gradient(135deg,#3B82F6,#8B5CF6)" }}>
                <Plus size={14} />Gider Ekle
              </button>
            </div>
          </div>
          <div className="flex items-center justify-between mb-2 py-1.5 px-3 rounded-xl bg-white/[0.03] border border-white/5">
            <div className="flex items-center gap-2">
              {session.user.user_metadata?.avatar_url
                ? <img src={session.user.user_metadata.avatar_url} className="w-5 h-5 rounded-full" alt="" />
                : <div className="w-5 h-5 rounded-full bg-white/10 flex items-center justify-center"><User size={10} className="text-white/50" /></div>}
              <span className="text-white/40 text-xs truncate max-w-[200px]">{session.user.user_metadata?.full_name || session.user.email}</span>
              {dataLoading && <div className="w-3 h-3 rounded-full border border-white/10 border-t-blue-400 animate-spin" />}
            </div>
            <button onClick={() => supabase.auth.signOut()} className="flex items-center gap-1 text-white/25 hover:text-red-400 text-xs transition-colors">
              <LogOut size={12} />Çıkış
            </button>
          </div>
          <div className="flex items-center justify-center gap-4 mb-2">
            <button onClick={() => navigate(-1)} className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-white/50 hover:bg-white/10 transition-colors"><ChevronLeft size={16} /></button>
            <span className="text-white font-semibold text-base min-w-[150px] text-center">{MONTHS_TR[curMonth]} {curYear}</span>
            <button onClick={() => navigate(1)} className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-white/50 hover:bg-white/10 transition-colors"><ChevronRight size={16} /></button>
          </div>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Gider ara..." className="w-full pl-8 pr-4 py-2 bg-white/5 border border-white/10 rounded-xl text-sm text-white placeholder-white/20 focus:outline-none focus:border-white/20" />
            </div>
            <select value={filterCat} onChange={e => setFilterCat(e.target.value)} className="rounded-xl px-3 py-2 bg-slate-700 border border-slate-500 text-white text-sm focus:outline-none font-medium" style={{ colorScheme: "dark" }}>
              <option value="all" className="bg-slate-800">Listele</option>
              {CATEGORIES.map(c => <option key={c.id} value={c.id} className="bg-slate-800">{c.label}</option>)}
            </select>
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-4 space-y-3">
        {showDash && (
          <div className="rounded-2xl border border-white/10 p-5" style={{ background: "linear-gradient(135deg,#1a1f2e,#161c2b)" }}>
            <h3 className="text-white/40 text-xs font-medium uppercase tracking-widest mb-4">Dashboard — {MONTHS_TR[curMonth]} {curYear}</h3>
            {pieData.length === 0 ? <p className="text-white/20 text-sm text-center py-4">Bu ay henüz gider yok</p> : (
              <div className="flex items-center gap-5">
                <MiniPie data={pieData} />
                <div className="flex-1 space-y-3 min-w-0">
                  {pieData.map(d => (
                    <div key={d.id} className="space-y-1">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: d.color }} />
                        <span className="text-white/60 text-xs flex-1 truncate">{d.label}</span>
                        <span className="text-white/50 text-xs">{d.pct}%</span>
                        <span className="text-white text-xs font-semibold" style={{ fontFamily: "monospace" }}>{fmt(d.value)} ₺</span>
                      </div>
                      <div className="h-1 rounded-full bg-white/5 overflow-hidden ml-4">
                        <div className="h-full rounded-full" style={{ width: `${d.pct}%`, background: d.color, opacity: 0.65 }} />
                      </div>
                    </div>
                  ))}
                  {changePct !== null && (
                    <div className={`flex items-center gap-1.5 pt-3 border-t border-white/10 text-xs font-medium ${parseFloat(changePct) > 0 ? "text-red-400" : "text-green-400"}`}>
                      {parseFloat(changePct) > 0 ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
                      Geçen aya göre {parseFloat(changePct) > 0 ? "+" : ""}{changePct}%
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {dataLoading ? (
          <div className="text-center py-16">
            <div className="w-8 h-8 rounded-full border-2 border-white/10 border-t-blue-400 animate-spin mx-auto mb-3" />
            <p className="text-white/20 text-sm">Veriler yükleniyor...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-white/20">
            <div className="text-4xl mb-3">📭</div>
            <p className="text-sm">{search || filterCat !== "all" ? "Arama sonucu bulunamadı" : "Bu ay henüz gider yok"}</p>
            {!search && filterCat === "all" && <button onClick={() => setModal("new")} className="mt-3 text-blue-400 text-sm hover:underline">Gider ekle →</button>}
          </div>
        ) : filtered.map(({ exp, inst }) => {
          const cat = getCat(exp.category);
          const isPaid = !!paid[`${exp.id}-${key}`];
          const overdue = isOverdue(exp);
          return (
            <div key={exp.id} className={`rounded-2xl border transition-all duration-200 ${isPaid ? "opacity-50" : ""} ${overdue ? "border-red-500/30" : "border-white/[0.06]"}`} style={{ background: "linear-gradient(135deg,#161c2b,#12192a)" }}>
              <div className="flex items-center gap-3 p-4">
                <button onClick={() => togglePaid(exp.id)} className={`flex-shrink-0 w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${isPaid ? "border-green-500 bg-green-500/20" : overdue ? "border-red-400/60" : "border-white/20 hover:border-white/40"}`}>
                  {isPaid && <Check size={12} className="text-green-400" />}
                  {!isPaid && overdue && <AlertCircle size={12} className="text-red-400" />}
                </button>
                <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: cat.color }} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className={`font-medium text-sm truncate ${overdue && !isPaid ? "text-red-400" : "text-white"}`}>{exp.name}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${cat.bg} ${cat.text} ${cat.border} border flex-shrink-0`}>{cat.label}</span>
                    {!exp.recurring && inst.total > 1 && <span className="text-xs px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-300 border border-purple-500/20 flex-shrink-0">{inst.index}/{inst.total} Taksit</span>}
                    {exp.recurring && <span className="text-xs px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 flex-shrink-0">Sabit</span>}
                  </div>
                  {overdue && !isPaid && <p className="text-red-400/60 text-xs mt-0.5">Ödeme tarihi geçti</p>}
                </div>
                <span className={`text-sm font-semibold flex-shrink-0 ${isPaid ? "line-through text-white/25" : "text-white"}`} style={{ fontFamily: "monospace" }}>{fmt(inst.amount)} ₺</span>
                <div className="flex items-center gap-1 flex-shrink-0">
                  <button onClick={() => setModal(exp)} className="w-7 h-7 rounded-lg bg-white/5 flex items-center justify-center text-white/30 hover:text-white/70 hover:bg-white/10 transition-all"><Edit2 size={12} /></button>
                  <button onClick={() => deleteExpense(exp.id)} className="w-7 h-7 rounded-lg bg-white/5 flex items-center justify-center text-white/30 hover:text-red-400 hover:bg-red-500/10 transition-all"><Trash2 size={12} /></button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-white/10" style={{ background: "rgba(13,17,28,0.96)", backdropFilter: "blur(20px)" }}>
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center gap-4">
          <div className="flex-1"><p className="text-white/40 text-xs">Toplam</p><p className="text-white font-semibold text-base" style={{ fontFamily: "monospace" }}>{fmt(totalMonth)} ₺</p></div>
          <div className="w-px h-8 bg-white/10" />
          <div className="flex-1 text-center"><p className="text-white/40 text-xs">Ödendi</p><p className="text-green-400 font-semibold text-base" style={{ fontFamily: "monospace" }}>{fmt(paidAmount)} ₺</p></div>
          <div className="w-px h-8 bg-white/10" />
          <div className="flex-1 text-right"><p className="text-white/40 text-xs">Kalan</p><p className={`font-semibold text-base ${remaining > 0 ? "text-orange-400" : "text-green-400"}`} style={{ fontFamily: "monospace" }}>{fmt(remaining)} ₺</p></div>
        </div>
        <div className="h-0.5 bg-white/5 mx-4 mb-2 rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full transition-all duration-500" style={{ width: `${totalMonth > 0 ? (paidAmount / totalMonth * 100) : 0}%` }} />
        </div>
      </div>

      {modal && <ExpenseModal initial={modal === "new" ? null : modal} onSave={handleSave} onClose={() => setModal(null)} />}
      {exportOpen && <ExportModal expenses={expenses} paid={paid} onClose={() => setExportOpen(false)} />}
    </div>
  );
}
