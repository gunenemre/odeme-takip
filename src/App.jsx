import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import {
  Plus, Search, Download, ChevronLeft, ChevronRight, X, Check,
  AlertCircle, PieChart, TrendingUp, TrendingDown, Trash2, Edit2,
  ToggleLeft, ToggleRight, FileSpreadsheet, FileText, LogOut, User, Palette
} from "lucide-react";
import { supabase } from "./supabaseClient";

// ─── TEMALAR ──────────────────────────────────────────────────────────────────
// Her tema sadece kendi renk paletini kullanır, uygulama renkleri (kategori vs) değişmez
const THEMES = {
  varsayilan: {
    name: "Varsayılan",
    emoji: "🌑",
    bg: "linear-gradient(160deg,#0d111c 0%,#111827 60%,#0f172a 100%)",
    headerBg: "rgba(13,17,28,0.93)",
    cardBg: "linear-gradient(135deg,#161c2b,#12192a)",
    panelBg: "linear-gradient(135deg,#1a1f2e,#161c2b)",
    modalBg: "linear-gradient(135deg,#1a1f2e,#111827)",
    bottomBg: "rgba(13,17,28,0.96)",
    border: "rgba(255,255,255,0.06)",
    text: "#ffffff",
    textMuted: "rgba(255,255,255,0.4)",
    textFaint: "rgba(255,255,255,0.2)",
    inputBg: "rgba(255,255,255,0.05)",
    inputBorder: "rgba(255,255,255,0.1)",
    userBarBg: "rgba(255,255,255,0.03)",
    progressBg: "rgba(255,255,255,0.05)",
    selectBg: "#334155",
    selectBorder: "#475569",
  },
  gece: {
    name: "Gece",
    emoji: "🌲",
    // #091413, #285A48, #408A71, #B0E4CC
    bg: "linear-gradient(160deg,#091413 0%,#0d1e1b 60%,#091413 100%)",
    headerBg: "rgba(9,20,19,0.95)",
    cardBg: "linear-gradient(135deg,#0f2420,#091413)",
    panelBg: "linear-gradient(135deg,#112820,#0d1e1b)",
    modalBg: "linear-gradient(135deg,#112820,#091413)",
    bottomBg: "rgba(9,20,19,0.97)",
    border: "rgba(64,138,113,0.15)",
    text: "#B0E4CC",
    textMuted: "rgba(176,228,204,0.5)",
    textFaint: "rgba(176,228,204,0.25)",
    inputBg: "rgba(40,90,72,0.2)",
    inputBorder: "rgba(64,138,113,0.25)",
    userBarBg: "rgba(40,90,72,0.1)",
    progressBg: "rgba(64,138,113,0.1)",
    selectBg: "#1a3d32",
    selectBorder: "#285A48",
  },
  pudra: {
    name: "Pudra",
    emoji: "🌸",
    // #FFDCDC, #FFF2EB, #FFE8CD, #FFD6BA
    bg: "linear-gradient(160deg,#fff2eb 0%,#ffe8cd 60%,#ffd6ba 100%)",
    headerBg: "rgba(255,242,235,0.95)",
    cardBg: "linear-gradient(135deg,#fff8f4,#fff2eb)",
    panelBg: "linear-gradient(135deg,#fff2eb,#ffe8cd)",
    modalBg: "linear-gradient(135deg,#fff8f4,#fff2eb)",
    bottomBg: "rgba(255,242,235,0.97)",
    border: "rgba(255,180,140,0.2)",
    text: "#7a4a2a",
    textMuted: "rgba(122,74,42,0.55)",
    textFaint: "rgba(122,74,42,0.3)",
    inputBg: "rgba(255,220,220,0.25)",
    inputBorder: "rgba(255,180,140,0.3)",
    userBarBg: "rgba(255,220,220,0.15)",
    progressBg: "rgba(255,180,140,0.15)",
    selectBg: "#ffe8cd",
    selectBorder: "#ffd6ba",
  },
  pamukSeker: {
    name: "Pamuk Şeker",
    emoji: "🍭",
    // #E97777, #FF9F9F, #FCDDB0, #FFFAD7
    bg: "linear-gradient(160deg,#fffad7 0%,#fcddb0 50%,#fff0f0 100%)",
    headerBg: "rgba(255,250,215,0.95)",
    cardBg: "linear-gradient(135deg,#fffdf0,#fffad7)",
    panelBg: "linear-gradient(135deg,#fffad7,#fcddb0)",
    modalBg: "linear-gradient(135deg,#fffdf0,#fffad7)",
    bottomBg: "rgba(255,250,215,0.97)",
    border: "rgba(233,119,119,0.2)",
    text: "#7a2a2a",
    textMuted: "rgba(122,42,42,0.55)",
    textFaint: "rgba(122,42,42,0.3)",
    inputBg: "rgba(252,221,176,0.3)",
    inputBorder: "rgba(233,119,119,0.25)",
    userBarBg: "rgba(252,221,176,0.2)",
    progressBg: "rgba(233,119,119,0.1)",
    selectBg: "#fcddb0",
    selectBorder: "#FF9F9F",
  },
  zeytin: {
    name: "Zeytin",
    emoji: "🫒",
    // #1B3C53, #234C6A, #456882, #E3E3E3
    bg: "linear-gradient(160deg,#1B3C53 0%,#234C6A 60%,#1B3C53 100%)",
    headerBg: "rgba(27,60,83,0.95)",
    cardBg: "linear-gradient(135deg,#1e4460,#1B3C53)",
    panelBg: "linear-gradient(135deg,#234C6A,#1e4460)",
    modalBg: "linear-gradient(135deg,#1e4460,#1B3C53)",
    bottomBg: "rgba(27,60,83,0.97)",
    border: "rgba(69,104,130,0.25)",
    text: "#E3E3E3",
    textMuted: "rgba(227,227,227,0.5)",
    textFaint: "rgba(227,227,227,0.25)",
    inputBg: "rgba(35,76,106,0.4)",
    inputBorder: "rgba(69,104,130,0.35)",
    userBarBg: "rgba(35,76,106,0.2)",
    progressBg: "rgba(69,104,130,0.15)",
    selectBg: "#234C6A",
    selectBorder: "#456882",
  },
};

// ─── CONSTANTS ────────────────────────────────────────────────────────────────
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

// ─── TEMA SEÇİCİ MODAL ───────────────────────────────────────────────────────
function ThemeModal({ currentTheme, onSelect, onClose, t }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.6)", backdropFilter: "blur(10px)" }}
      onClick={onClose}>
      <div className="w-full max-w-sm rounded-2xl border shadow-2xl overflow-hidden"
        style={{ background: t.modalBg, borderColor: t.inputBorder }}
        onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between p-5 border-b" style={{ borderColor: t.inputBorder }}>
          <h2 className="font-semibold text-base" style={{ color: t.text }}>Tema Seç</h2>
          <button onClick={onClose} style={{ color: t.textMuted }} className="hover:opacity-80"><X size={18} /></button>
        </div>
        <div className="p-4 space-y-2">
          {Object.entries(THEMES).map(([key, theme]) => (
            <button key={key} onClick={() => { onSelect(key); onClose(); }}
              className="w-full flex items-center gap-3 rounded-xl px-4 py-3 transition-all hover:opacity-80"
              style={{
                background: currentTheme === key ? t.inputBg : "transparent",
                border: `1px solid ${currentTheme === key ? t.inputBorder : "transparent"}`,
              }}>
              {/* Mini önizleme */}
              <div className="w-8 h-8 rounded-lg flex-shrink-0 flex items-center justify-center text-lg" style={{ background: theme.bg }}>
                {theme.emoji}
              </div>
              <span className="font-medium text-sm" style={{ color: t.text }}>{theme.name}</span>
              {currentTheme === key && (
                <span className="ml-auto text-xs px-2 py-0.5 rounded-full" style={{ background: t.inputBg, color: t.textMuted }}>Aktif</span>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── PIE CHART ────────────────────────────────────────────────────────────────
function MiniPie({ data }) {
  const [hovered, setHovered] = useState(null);
  if (!data.length) return <div className="w-36 h-36 rounded-full flex items-center justify-center text-xs" style={{ background: "rgba(255,255,255,0.05)", color: "rgba(255,255,255,0.2)" }}>Veri yok</div>;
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
        <path key={i} d={s.path} fill={s.color}
          opacity={hovered === null || hovered === i ? 0.9 : 0.3}
          style={{ transition: "opacity 0.15s", cursor: "pointer" }}
          onMouseEnter={() => setHovered(i)} onMouseLeave={() => setHovered(null)} />
      ))}
      <circle cx="50" cy="50" r="22" fill="rgba(0,0,0,0.4)" />
      {hovered !== null && (
        <>
          <text x="50" y="47" textAnchor="middle" fontSize="8" fill="white" fontWeight="700">{slices[hovered].pct}%</text>
          <text x="50" y="57" textAnchor="middle" fontSize="4.5" fill="rgba(255,255,255,0.7)">{slices[hovered].label}</text>
        </>
      )}
    </svg>
  );
}

// ─── EXPORT MODAL ─────────────────────────────────────────────────────────────
function ExportModal({ expenses, paid, onClose, t }) {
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.75)", backdropFilter: "blur(10px)" }} onClick={onClose}>
      <div className="w-full max-w-sm rounded-2xl border shadow-2xl"
        style={{ background: t.modalBg, borderColor: t.inputBorder }} onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between p-5 border-b" style={{ borderColor: t.inputBorder }}>
          <h2 className="font-semibold" style={{ color: t.text }}>Dışa Aktar</h2>
          <button onClick={onClose} style={{ color: t.textMuted }}><X size={18} /></button>
        </div>
        <div className="p-5 space-y-4">
          <div>
            <label className="text-xs font-medium mb-2 block" style={{ color: t.textMuted }}>Ay Seçimi</label>
            <div className="grid grid-cols-2 gap-2">
              <select value={selMonth} onChange={e => setSelMonth(parseInt(e.target.value))}
                className="rounded-xl px-3 py-2.5 text-sm focus:outline-none"
                style={{ background: t.inputBg, border: `1px solid ${t.inputBorder}`, color: t.text, colorScheme: "dark" }}>
                {MONTHS_TR.map((m, i) => <option key={i} value={i}>{m}</option>)}
              </select>
              <select value={selYear} onChange={e => setSelYear(parseInt(e.target.value))}
                className="rounded-xl px-3 py-2.5 text-sm focus:outline-none"
                style={{ background: t.inputBg, border: `1px solid ${t.inputBorder}`, color: t.text, colorScheme: "dark" }}>
                {[today.getFullYear()-1, today.getFullYear(), today.getFullYear()+1].map(y => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
          </div>
          <div className="rounded-xl px-4 py-3" style={{ background: t.inputBg, border: `1px solid ${t.inputBorder}` }}>
            <p className="text-xs mb-1" style={{ color: t.textMuted }}>{MONTHS_TR[selMonth]} {selYear}</p>
            <p className="font-semibold" style={{ color: t.text }}>{monthItems.length} gider — {fmt(totalAmt)} ₺</p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <button onClick={doXLSX} disabled={exporting || !monthItems.length} className="flex flex-col items-center gap-2 rounded-xl py-4 border border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/20 transition-all disabled:opacity-40 disabled:cursor-not-allowed">
              <FileSpreadsheet size={22} className="text-emerald-400" />
              <span className="text-emerald-400 text-xs font-semibold">Excel (.xlsx)</span>
            </button>
            <button onClick={doPDF} disabled={exporting || !monthItems.length} className="flex flex-col items-center gap-2 rounded-xl py-4 border border-red-500/30 bg-red-500/10 hover:bg-red-500/20 transition-all disabled:opacity-40 disabled:cursor-not-allowed">
              <FileText size={22} className="text-red-400" />
              <span className="text-red-400 text-xs font-semibold">PDF</span>
            </button>
          </div>
          {exporting && <p className="text-center text-xs animate-pulse" style={{ color: t.textMuted }}>Hazırlanıyor...</p>}
          {!monthItems.length && <p className="text-center text-xs text-orange-400/70">Bu ayda gider bulunamadı.</p>}
        </div>
      </div>
    </div>
  );
}

// ─── EXPENSE MODAL ────────────────────────────────────────────────────────────
function ExpenseModal({ initial, onSave, onClose, t }) {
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

  const inputStyle = { background: t.inputBg, border: `1px solid ${t.inputBorder}`, color: t.text };
  const inputStyleErr = { background: t.inputBg, border: "1px solid rgba(239,68,68,0.6)", color: t.text };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.75)", backdropFilter: "blur(10px)" }} onClick={onClose}>
      <div className="w-full max-w-md rounded-2xl border shadow-2xl max-h-[92vh] overflow-y-auto"
        style={{ background: t.modalBg, borderColor: t.inputBorder }} onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between p-5 border-b sticky top-0 z-10"
          style={{ background: t.modalBg, borderColor: t.inputBorder }}>
          <h2 className="font-semibold text-lg" style={{ color: t.text }}>{form.id ? "Gideri Düzenle" : "Yeni Gider Ekle"}</h2>
          <button onClick={onClose} style={{ color: t.textMuted }}><X size={20} /></button>
        </div>
        <div className="p-5 space-y-4">
          <div>
            <label className="text-xs font-medium mb-1 block" style={{ color: t.textMuted }}>Gider Adı</label>
            <input value={form.name} onChange={e => set("name", e.target.value)} placeholder="örn. Netflix, Kira..."
              className="w-full rounded-xl px-4 py-2.5 text-sm focus:outline-none placeholder-opacity-30"
              style={errors.name ? inputStyleErr : inputStyle} />
            {errors.name && <p className="text-red-400 text-xs mt-1">Gider adı zorunludur</p>}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium mb-1 block" style={{ color: t.textMuted }}>Toplam Miktar (₺)</label>
              <input type="number" min="0" step="0.01" value={form.amount} onChange={e => set("amount", e.target.value)} placeholder="0.00"
                className="w-full rounded-xl px-4 py-2.5 text-sm focus:outline-none"
                style={errors.amount ? inputStyleErr : inputStyle} />
              {errors.amount && <p className="text-red-400 text-xs mt-1">Geçerli miktar giriniz</p>}
            </div>
            <div>
              <label className="text-xs font-medium mb-1 block" style={{ color: form.recurring ? t.textFaint : t.textMuted }}>
                Taksit Sayısı <span style={{ color: t.textFaint }}>(opsiyonel)</span>
              </label>
              <input type="number" min="1" max="120" value={form.installmentCount} onChange={e => setInstallment(e.target.value)}
                disabled={form.recurring} placeholder="örn. 4, 12..."
                className="w-full rounded-xl px-4 py-2.5 text-sm focus:outline-none"
                style={{ ...inputStyle, opacity: form.recurring ? 0.3 : 1, cursor: form.recurring ? "not-allowed" : "text" }} />
            </div>
          </div>
          {preview && (
            <div className="rounded-xl px-4 py-3 border flex items-center justify-between gap-3"
              style={{ background: form.recurring ? "rgba(59,130,246,0.1)" : "rgba(168,85,247,0.1)", borderColor: form.recurring ? "rgba(59,130,246,0.25)" : "rgba(168,85,247,0.25)" }}>
              <div>
                <p className="text-xs" style={{ color: form.recurring ? "rgba(147,197,253,0.8)" : "rgba(216,180,254,0.8)" }}>{preview.label}</p>
                <p className="text-xs mt-0.5" style={{ color: form.recurring ? "rgba(147,197,253,0.6)" : "rgba(216,180,254,0.6)" }}>{form.recurring ? "Her ay aynı tutar ödenir" : "Aylık taksit tutarı:"}</p>
              </div>
              <span className="text-lg font-bold" style={{ color: form.recurring ? "#bfdbfe" : "#e9d5ff", fontFamily: "monospace" }}>{fmt(preview.perMonth)} ₺</span>
            </div>
          )}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium mb-1 block" style={{ color: t.textMuted }}>Başlangıç Tarihi</label>
              <input type="date" value={form.startDate} onChange={e => set("startDate", e.target.value)}
                className="w-full rounded-xl px-3 py-2.5 text-sm focus:outline-none"
                style={errors.startDate ? inputStyleErr : { ...inputStyle, colorScheme: "dark" }} />
              {errors.startDate && <p className="text-red-400 text-xs mt-1">Tarih seçiniz</p>}
            </div>
            <div>
              <label className="text-xs font-medium mb-1 block" style={{ color: (form.recurring || form.installmentCount) ? t.textFaint : t.textMuted }}>
                Bitiş Tarihi <span style={{ color: t.textFaint }}>(opsiyonel)</span>
              </label>
              <input type="date" value={form.endDate} onChange={e => set("endDate", e.target.value)}
                disabled={!!form.recurring || !!form.installmentCount}
                className="w-full rounded-xl px-3 py-2.5 text-sm focus:outline-none"
                style={{ ...inputStyle, colorScheme: "dark", opacity: (form.recurring || form.installmentCount) ? 0.3 : 1, cursor: (form.recurring || form.installmentCount) ? "not-allowed" : "text" }} />
            </div>
          </div>
          <div>
            <label className="text-xs font-medium mb-2 block" style={{ color: t.textMuted }}>Kategori</label>
            <div className="grid grid-cols-4 gap-2">
              {CATEGORIES.map(cat => (
                <button key={cat.id} onClick={() => set("category", cat.id)}
                  className={`rounded-xl py-2 px-1 text-xs font-medium border transition-all ${form.category === cat.id ? `${cat.bg} ${cat.text} ${cat.border}` : "hover:opacity-80"}`}
                  style={form.category !== cat.id ? { background: t.inputBg, border: `1px solid ${t.inputBorder}`, color: t.textMuted } : {}}>
                  {cat.label}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center justify-between p-3 rounded-xl border transition-all"
            style={{ background: form.recurring ? "rgba(59,130,246,0.1)" : t.userBarBg, borderColor: form.recurring ? "rgba(59,130,246,0.3)" : t.inputBorder }}>
            <div>
              <p className="text-sm font-medium" style={{ color: t.text }}>Sabit Tutarlı Ödeme</p>
              <p className="text-xs mt-0.5" style={{ color: t.textMuted }}>Her ay tam tutar — 12 ay boyunca</p>
            </div>
            <button onClick={toggleRecurring} className="flex-shrink-0 ml-3">
              {form.recurring ? <ToggleRight size={34} className="text-blue-400" /> : <ToggleLeft size={34} style={{ color: t.textFaint }} />}
            </button>
          </div>
        </div>
        <div className="p-5 pt-0 flex gap-3">
          <button onClick={onClose} className="flex-1 rounded-xl py-2.5 text-sm hover:opacity-80"
            style={{ border: `1px solid ${t.inputBorder}`, color: t.textMuted }}>İptal</button>
          <button onClick={handleSave} className="flex-1 rounded-xl py-2.5 text-white text-sm font-medium hover:scale-[1.02] active:scale-95"
            style={{ background: "linear-gradient(135deg,#3B82F6,#8B5CF6)" }}>Kaydet</button>
        </div>
      </div>
    </div>
  );
}

// ─── LOGIN SCREEN ─────────────────────────────────────────────────────────────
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

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [session, setSession] = useState(undefined);
  const [expenses, setExpenses] = useState([]);
  const [paid, setPaid] = useState({});
  const [themeKey, setThemeKey] = useState("varsayilan");
  const [dataLoading, setDataLoading] = useState(false);
  const [curYear, setCurYear] = useState(today.getFullYear());
  const [curMonth, setCurMonth] = useState(today.getMonth());
  const [search, setSearch] = useState("");
  const [filterCat, setFilterCat] = useState("all");
  const [modal, setModal] = useState(null);
  const [exportOpen, setExportOpen] = useState(false);
  const [themeOpen, setThemeOpen] = useState(false);
  const [showDash, setShowDash] = useState(false);
  const saveTimer = useRef(null);
  const expensesRef = useRef(expenses);
  const paidRef = useRef(paid);
  expensesRef.current = expenses;
  paidRef.current = paid;

  const t = THEMES[themeKey] || THEMES.varsayilan;

  // Auth
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session ?? null));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, s) => setSession(s ?? null));
    return () => subscription.unsubscribe();
  }, []);

  // Veri + tema yükle
  useEffect(() => {
    if (!session?.user) return;
    setDataLoading(true);
    const uid = session.user.id;
    Promise.all([
      supabase.from("expenses").select("data").eq("user_id", uid).maybeSingle(),
      supabase.from("paid_state").select("data").eq("user_id", uid).maybeSingle(),
      supabase.from("user_settings").select("data").eq("user_id", uid).maybeSingle(),
    ]).then(([expRes, paidRes, settingsRes]) => {
      setExpenses(expRes.data?.data || []);
      setPaid(paidRes.data?.data || {});
      if (settingsRes.data?.data?.theme) setThemeKey(settingsRes.data.data.theme);
      setDataLoading(false);
    });
  }, [session?.user?.id]);

  // Tema değişince kaydet
  const handleThemeChange = async (key) => {
    setThemeKey(key);
    if (!session?.user) return;
    const uid = session.user.id;
    await supabase.from("user_settings").upsert(
      { user_id: uid, data: { theme: key }, updated_at: new Date().toISOString() },
      { onConflict: "user_id" }
    );
  };

  const scheduleSave = useCallback(() => {
    if (!session?.user) return;
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(async () => {
      const uid = session.user.id;
      await supabase.from("expenses").upsert(
        { user_id: uid, data: expensesRef.current, updated_at: new Date().toISOString() },
        { onConflict: "user_id" }
      );
      await supabase.from("paid_state").upsert(
        { user_id: uid, data: paidRef.current, updated_at: new Date().toISOString() },
        { onConflict: "user_id" }
      );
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
    <div className="min-h-screen pb-28" style={{ background: t.bg, color: t.text, fontFamily: "'DM Sans', sans-serif" }}>

      {/* HEADER */}
      <div className="sticky top-0 z-40 border-b" style={{ background: t.headerBg, backdropFilter: "blur(20px)", borderColor: t.border }}>
        <div className="max-w-2xl mx-auto px-4 py-3">

          {/* Üst bar */}
          <div className="flex items-center justify-between mb-2">
            <div>
              <h1 className="font-semibold text-lg tracking-tight" style={{ color: t.text }}>Ödeme Takip Sistemi</h1>
              <p className="text-xs" style={{ color: t.textMuted }}>Akıllı Bütçe Yönetimi</p>
            </div>
            <div className="flex items-center gap-2">
              {/* Tema butonu */}
              <button onClick={() => setThemeOpen(true)}
                className="rounded-xl px-3 py-2 text-xs font-medium border transition-all hover:opacity-80"
                style={{ background: t.inputBg, borderColor: t.inputBorder, color: t.textMuted }}>
                <Palette size={14} className="inline mr-1" />{t.emoji}
              </button>
              <button onClick={() => setShowDash(!showDash)}
                className="rounded-xl px-3 py-2 text-xs font-medium border transition-all"
                style={showDash ? { background: "rgba(59,130,246,0.2)", color: "#60a5fa", borderColor: "rgba(59,130,246,0.3)" } : { background: t.inputBg, borderColor: t.inputBorder, color: t.textMuted }}>
                <PieChart size={14} className="inline mr-1" />Panel
              </button>
              <button onClick={() => setExportOpen(true)}
                className="rounded-xl px-3 py-2 text-xs font-medium border transition-all hover:opacity-80 flex items-center gap-1"
                style={{ background: t.inputBg, borderColor: t.inputBorder, color: t.textMuted }}>
                <Download size={14} />Dışa Aktar
              </button>
              <button onClick={() => setModal("new")}
                className="rounded-xl px-3 py-2 text-xs font-semibold text-white flex items-center gap-1 transition-all hover:scale-105 active:scale-95"
                style={{ background: "linear-gradient(135deg,#3B82F6,#8B5CF6)" }}>
                <Plus size={14} />Gider Ekle
              </button>
            </div>
          </div>

          {/* Kullanıcı bar */}
          <div className="flex items-center justify-between mb-2 py-1.5 px-3 rounded-xl border"
            style={{ background: t.userBarBg, borderColor: t.border }}>
            <div className="flex items-center gap-2">
              {session.user.user_metadata?.avatar_url
                ? <img src={session.user.user_metadata.avatar_url} className="w-5 h-5 rounded-full" alt="" />
                : <div className="w-5 h-5 rounded-full flex items-center justify-center" style={{ background: t.inputBg }}><User size={10} style={{ color: t.textMuted }} /></div>}
              <span className="text-xs truncate max-w-[200px]" style={{ color: t.textMuted }}>{session.user.user_metadata?.full_name || session.user.email}</span>
              {dataLoading && <div className="w-3 h-3 rounded-full border border-t-blue-400 animate-spin" style={{ borderColor: t.border }} />}
            </div>
            <button onClick={() => supabase.auth.signOut()} className="flex items-center gap-1 text-xs transition-colors hover:text-red-400" style={{ color: t.textFaint }}>
              <LogOut size={12} />Çıkış
            </button>
          </div>

          {/* Ay nav */}
          <div className="flex items-center justify-center gap-4 mb-2">
            <button onClick={() => navigate(-1)} className="w-8 h-8 rounded-lg border flex items-center justify-center transition-colors hover:opacity-80"
              style={{ background: t.inputBg, borderColor: t.inputBorder, color: t.textMuted }}>
              <ChevronLeft size={16} />
            </button>
            <span className="font-semibold text-base min-w-[150px] text-center" style={{ color: t.text }}>{MONTHS_TR[curMonth]} {curYear}</span>
            <button onClick={() => navigate(1)} className="w-8 h-8 rounded-lg border flex items-center justify-center transition-colors hover:opacity-80"
              style={{ background: t.inputBg, borderColor: t.inputBorder, color: t.textMuted }}>
              <ChevronRight size={16} />
            </button>
          </div>

          {/* Arama */}
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: t.textFaint }} />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Gider ara..."
                className="w-full pl-8 pr-4 py-2 rounded-xl text-sm focus:outline-none"
                style={{ background: t.inputBg, border: `1px solid ${t.inputBorder}`, color: t.text }} />
            </div>
            <select value={filterCat} onChange={e => setFilterCat(e.target.value)}
              className="rounded-xl px-3 py-2 text-sm focus:outline-none font-medium"
              style={{ background: t.selectBg, border: `1px solid ${t.selectBorder}`, color: t.text, colorScheme: "dark" }}>
              <option value="all">Listele</option>
              {CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
            </select>
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-4 space-y-3">

        {/* DASHBOARD */}
        {showDash && (
          <div className="rounded-2xl border p-5" style={{ background: t.panelBg, borderColor: t.border }}>
            <h3 className="text-xs font-medium uppercase tracking-widest mb-4" style={{ color: t.textMuted }}>
              Harcama Dağılımı — {MONTHS_TR[curMonth]} {curYear}
            </h3>
            {pieData.length === 0
              ? <p className="text-sm text-center py-4" style={{ color: t.textFaint }}>Bu ay henüz gider yok</p>
              : <div className="flex items-center gap-5">
                  <MiniPie data={pieData} />
                  <div className="flex-1 space-y-3 min-w-0">
                    {pieData.map(d => (
                      <div key={d.id} className="space-y-1">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: d.color }} />
                          <span className="text-xs flex-1 truncate" style={{ color: t.textMuted }}>{d.label}</span>
                          <span className="text-xs" style={{ color: t.textMuted }}>{d.pct}%</span>
                          <span className="text-xs font-semibold" style={{ color: t.text, fontFamily: "monospace" }}>{fmt(d.value)} ₺</span>
                        </div>
                        <div className="h-1 rounded-full overflow-hidden ml-4" style={{ background: t.progressBg }}>
                          <div className="h-full rounded-full" style={{ width: `${d.pct}%`, background: d.color, opacity: 0.7 }} />
                        </div>
                      </div>
                    ))}
                    {changePct !== null && (
                      <div className={`flex items-center gap-1.5 pt-3 border-t text-xs font-medium ${parseFloat(changePct) > 0 ? "text-red-400" : "text-green-400"}`}
                        style={{ borderColor: t.border }}>
                        {parseFloat(changePct) > 0 ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
                        Geçen aya göre {parseFloat(changePct) > 0 ? "+" : ""}{changePct}%
                      </div>
                    )}
                  </div>
                </div>}
          </div>
        )}

        {/* LİSTE */}
        {dataLoading ? (
          <div className="text-center py-16">
            <div className="w-8 h-8 rounded-full border-2 border-t-blue-400 animate-spin mx-auto mb-3" style={{ borderColor: t.border }} />
            <p className="text-sm" style={{ color: t.textFaint }}>Veriler yükleniyor...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-4xl mb-3">📭</div>
            <p className="text-sm" style={{ color: t.textFaint }}>{search || filterCat !== "all" ? "Arama sonucu bulunamadı" : "Bu ay henüz gider yok"}</p>
            {!search && filterCat === "all" && <button onClick={() => setModal("new")} className="mt-3 text-blue-400 text-sm hover:underline">Gider ekle →</button>}
          </div>
        ) : filtered.map(({ exp, inst }) => {
          const cat = getCat(exp.category);
          const isPaid = !!paid[`${exp.id}-${key}`];
          const overdue = isOverdue(exp);
          return (
            <div key={exp.id} className="rounded-2xl border transition-all duration-200"
              style={{ background: t.cardBg, borderColor: overdue ? "rgba(239,68,68,0.3)" : t.border, opacity: isPaid ? 0.55 : 1 }}>
              <div className="flex items-center gap-3 p-4">
                <button onClick={() => togglePaid(exp.id)}
                  className="flex-shrink-0 w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all"
                  style={{ borderColor: isPaid ? "#22c55e" : overdue ? "rgba(248,113,113,0.7)" : t.inputBorder, background: isPaid ? "rgba(34,197,94,0.15)" : "transparent" }}>
                  {isPaid && <Check size={12} className="text-green-400" />}
                  {!isPaid && overdue && <AlertCircle size={12} className="text-red-400" />}
                </button>
                <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: cat.color }} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="font-medium text-sm truncate" style={{ color: overdue && !isPaid ? "#f87171" : t.text }}>{exp.name}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${cat.bg} ${cat.text} ${cat.border} border flex-shrink-0`}>{cat.label}</span>
                    {!exp.recurring && inst.total > 1 && <span className="text-xs px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-300 border border-purple-500/20 flex-shrink-0">{inst.index}/{inst.total} Taksit</span>}
                    {exp.recurring && <span className="text-xs px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 flex-shrink-0">Sabit</span>}
                  </div>
                  {overdue && !isPaid && <p className="text-red-400/60 text-xs mt-0.5">Ödeme tarihi geçti</p>}
                </div>
                <span className="text-sm font-semibold flex-shrink-0" style={{ color: isPaid ? t.textFaint : t.text, textDecoration: isPaid ? "line-through" : "none", fontFamily: "monospace" }}>
                  {fmt(inst.amount)} ₺
                </span>
                <div className="flex items-center gap-1 flex-shrink-0">
                  <button onClick={() => setModal(exp)} className="w-7 h-7 rounded-lg flex items-center justify-center transition-all hover:opacity-80"
                    style={{ background: t.inputBg, color: t.textMuted }}><Edit2 size={12} /></button>
                  <button onClick={() => deleteExpense(exp.id)} className="w-7 h-7 rounded-lg flex items-center justify-center transition-all hover:text-red-400"
                    style={{ background: t.inputBg, color: t.textMuted }}><Trash2 size={12} /></button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ALT BAR */}
      <div className="fixed bottom-0 left-0 right-0 z-40 border-t" style={{ background: t.bottomBg, backdropFilter: "blur(20px)", borderColor: t.border }}>
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center gap-4">
          <div className="flex-1">
            <p className="text-xs" style={{ color: t.textMuted }}>Toplam</p>
            <p className="font-semibold text-base" style={{ color: t.text, fontFamily: "monospace" }}>{fmt(totalMonth)} ₺</p>
          </div>
          <div className="w-px h-8" style={{ background: t.border }} />
          <div className="flex-1 text-center">
            <p className="text-xs" style={{ color: t.textMuted }}>Ödendi</p>
            <p className="font-semibold text-base text-green-400" style={{ fontFamily: "monospace" }}>{fmt(paidAmount)} ₺</p>
          </div>
          <div className="w-px h-8" style={{ background: t.border }} />
          <div className="flex-1 text-right">
            <p className="text-xs" style={{ color: t.textMuted }}>Kalan</p>
            <p className="font-semibold text-base" style={{ color: remaining > 0 ? "#fb923c" : "#4ade80", fontFamily: "monospace" }}>{fmt(remaining)} ₺</p>
          </div>
        </div>
        <div className="h-0.5 mx-4 mb-2 rounded-full overflow-hidden" style={{ background: t.progressBg }}>
          <div className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full transition-all duration-500"
            style={{ width: `${totalMonth > 0 ? (paidAmount / totalMonth * 100) : 0}%` }} />
        </div>
      </div>

      {/* MODALS */}
      {themeOpen && <ThemeModal currentTheme={themeKey} onSelect={handleThemeChange} onClose={() => setThemeOpen(false)} t={t} />}
      {modal && <ExpenseModal initial={modal === "new" ? null : modal} onSave={handleSave} onClose={() => setModal(null)} t={t} />}
      {exportOpen && <ExportModal expenses={expenses} paid={paid} onClose={() => setExportOpen(false)} t={t} />}
    </div>
  );
}
