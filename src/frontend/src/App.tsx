// ============================================================
// TIGOY.com | QuoteFlow — Dynamic Price Quote Generator
// ============================================================
// EASY EDITING GUIDE:
//   • Change service names/prices: edit DEFAULT_BASE_SERVICES below
//   • Change add-on names/prices: edit DEFAULT_ADDONS below
//   • Change default tax name/rate: edit DEFAULT_TAX_NAME / DEFAULT_TAX_RATE
//   • Change default discount rate: edit DEFAULT_DISCOUNT_RATE
//   • Change ad banner URLs: edit TOP_AD / BOTTOM_AD constants
//   • Change nav links: edit NAV_LINKS constant
// ============================================================

import { useCallback, useEffect, useRef, useState } from "react";

// ─── AD BANNER CONFIGURATION ─────────────────────────────────
// Change these URLs to update advertisement banners.
const TOP_AD = {
  imgSrc: "https://adsection.tigoy.com/001.png",
  href: "https://adsection.tigoy.com/ad001.html",
  alt: "Advertisement",
  width: 960,
  height: 200,
};
const BOTTOM_AD = {
  imgSrc: "https://adsection.tigoy.com/002.png",
  href: "https://adsection.tigoy.com/ad002.html",
  alt: "Advertisement",
  width: 960,
  height: 200,
};

// ─── NAVIGATION LINKS ────────────────────────────────────────
// Add, remove, or edit navigation links here.
const NAV_LINKS = [
  { label: "Home", href: "https://hubcity.net" },
  { label: "Other Tools", href: "https://hubcity.net/businesstools.html" },
  { label: "Crypto Tools", href: "https://hubcity.net/cryptotools.html" },
  { label: "Contact Us", href: "https://hubcity.net/contacthubcity.html" },
];

// ─── SERVICE DATA ─────────────────────────────────────────────
// Prices in CENTS (integer) to avoid floating-point errors.
// Display = cents / 100. Example: 15000 cents = $150.00
const DEFAULT_BASE_SERVICES = [
  {
    id: "b1",
    name: "Standard Service",
    desc: "Basic inspection & diagnostics",
    priceCents: 15000,
  },
  {
    id: "b2",
    name: "Deep System Overhaul",
    desc: "Comprehensive parts & labor",
    priceCents: 35000,
  },
];
const DEFAULT_ADDONS = [
  { id: "a1", name: "Emergency / After-Hours Fee", priceCents: 7500 },
  { id: "a2", name: "Disposal of Old Parts", priceCents: 5000 },
  { id: "a3", name: "Extended 2-Year Warranty", priceCents: 12000 },
];

// ─── DEFAULT TAX / DISCOUNT ───────────────────────────────────
const DEFAULT_TAX_NAME = "Tax"; // label shown in UI
const DEFAULT_TAX_RATE = 8; // percent
const DEFAULT_DISCOUNT_RATE = 10; // percent (first-time customer)

// ─── TYPES ────────────────────────────────────────────────────
interface BaseService {
  id: string;
  name: string;
  desc: string;
  priceCents: number;
}
interface Addon {
  id: string;
  name: string;
  priceCents: number;
}
interface AppState {
  baseServices: BaseService[];
  addons: Addon[];
  selectedBaseId: string;
  selectedAddonIds: string[];
  taxEnabled: boolean;
  taxName: string;
  taxRate: number;
  discountEnabled: boolean;
  discountRate: number;
  clientName: string;
  clientAddress: string;
}

// ─── HELPERS ──────────────────────────────────────────────────
// Format cents as a currency string using Intl.NumberFormat
const fmt = (cents: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
    cents / 100,
  );

const STORAGE_KEY = "quoteflow_state_v1";

function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as AppState;
  } catch {
    /* ignore */
  }
  return {
    baseServices: DEFAULT_BASE_SERVICES,
    addons: DEFAULT_ADDONS,
    selectedBaseId: DEFAULT_BASE_SERVICES[0].id,
    selectedAddonIds: [],
    taxEnabled: false,
    taxName: DEFAULT_TAX_NAME,
    taxRate: DEFAULT_TAX_RATE,
    discountEnabled: false,
    discountRate: DEFAULT_DISCOUNT_RATE,
    clientName: "",
    clientAddress: "",
  };
}

function saveState(s: AppState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
  } catch {
    /* ignore */
  }
}

// All arithmetic in integer cents — avoids floating-point rounding bugs
function calcTotals(s: AppState) {
  const base = s.baseServices.find((b) => b.id === s.selectedBaseId);
  const basePrice = base?.priceCents ?? 0;
  const addonTotal = s.selectedAddonIds.reduce((sum, id) => {
    const a = s.addons.find((x) => x.id === id);
    return sum + (a?.priceCents ?? 0);
  }, 0);
  const subtotal = basePrice + addonTotal;
  const discountCents = s.discountEnabled
    ? Math.round((subtotal * s.discountRate) / 100)
    : 0;
  const afterDiscount = subtotal - discountCents;
  const taxCents = s.taxEnabled
    ? Math.round((afterDiscount * s.taxRate) / 100)
    : 0;
  const total = afterDiscount + taxCents;
  return { subtotal, discountCents, taxCents, total, base };
}

// ─── INLINE EDIT FIELD ────────────────────────────────────────
// Shows as text; click to show input; blur or Enter to save.
function InlineEdit({
  value,
  onSave,
  isNumber = false,
  className = "",
}: {
  value: string | number;
  onSave: (v: string) => void;
  isNumber?: boolean;
  className?: string;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(String(value));
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing) ref.current?.focus();
  }, [editing]);

  const commit = () => {
    setEditing(false);
    const val = draft.trim();
    onSave(val !== "" ? val : String(value));
  };

  if (editing) {
    return (
      <input
        ref={ref}
        type={isNumber ? "number" : "text"}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => e.key === "Enter" && commit()}
        className={`inline-block border border-indigo-400 rounded px-1 py-0.5 text-sm outline-none focus:ring-2 focus:ring-indigo-400 ${className}`}
        style={{ width: isNumber ? 70 : 160 }}
        data-ocid="inline_edit.input"
      />
    );
  }
  return (
    <button
      type="button"
      onClick={() => {
        setDraft(String(value));
        setEditing(true);
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          setDraft(String(value));
          setEditing(true);
        }
      }}
      title="Click to edit"
      className={`cursor-pointer hover:bg-indigo-50 hover:text-indigo-700 rounded px-0.5 -mx-0.5 transition-colors bg-transparent border-0 p-0 font-inherit text-inherit ${className}`}
      data-ocid="inline_edit.trigger"
    >
      {value}
    </button>
  );
}

// ─── ANIMATED TOTAL ───────────────────────────────────────────
// Counts from previous value to new value for a premium feel.
function AnimatedTotal({ cents }: { cents: number }) {
  const [display, setDisplay] = useState(cents);
  const prev = useRef(cents);
  const raf = useRef<number | null>(null);

  useEffect(() => {
    if (raf.current) cancelAnimationFrame(raf.current);
    const from = prev.current;
    const to = cents;
    if (from === to) return;
    const duration = 600;
    const t0 = performance.now();
    function step(now: number) {
      const p = Math.min((now - t0) / duration, 1);
      const eased = p === 1 ? 1 : 1 - 2 ** (-10 * p); // easeOutExpo
      setDisplay(Math.round(from + (to - from) * eased));
      if (p < 1) raf.current = requestAnimationFrame(step);
      else prev.current = to;
    }
    raf.current = requestAnimationFrame(step);
    return () => {
      if (raf.current) cancelAnimationFrame(raf.current);
    };
  }, [cents]);

  return (
    <span className="text-2xl font-black text-indigo-600">{fmt(display)}</span>
  );
}

// ─── AD BANNER ────────────────────────────────────────────────
function AdBanner({ ad }: { ad: typeof TOP_AD }) {
  return (
    <div className="w-full py-3 flex justify-center bg-slate-100 border-y border-slate-200 print:hidden">
      <a
        href={ad.href}
        target="_blank"
        rel="noopener noreferrer"
        className="block max-w-[960px] w-full px-4"
      >
        <img
          src={ad.imgSrc}
          alt={ad.alt}
          width={ad.width}
          height={ad.height}
          className="w-full h-auto object-contain"
          style={{ maxHeight: 200 }}
        />
      </a>
    </div>
  );
}

// ─── PRINT TEMPLATE ───────────────────────────────────────────
// Invisible on screen; shown only when printing (A4-friendly).
function PrintTemplate({ state }: { state: AppState }) {
  const { subtotal, discountCents, taxCents, total, base } = calcTotals(state);
  const today = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  return (
    <div className="hidden print:block p-10 text-black">
      <div className="border-b-2 border-black pb-4 mb-6">
        <h1 className="text-3xl font-black">TIGOY.com | QuoteFlow</h1>
        <p className="text-sm mt-1">
          Quote Valid For 30 Days &bull; Generated: {today}
        </p>
        {state.clientName && (
          <p className="mt-2">
            <strong>Client:</strong> {state.clientName}
          </p>
        )}
        {state.clientAddress && (
          <p>
            <strong>Address:</strong> {state.clientAddress}
          </p>
        )}
      </div>
      <h2 className="font-bold text-lg mb-3">Itemized Quote</h2>
      <table className="w-full text-sm mb-6">
        <tbody>
          <tr>
            <td className="py-1">{base?.name ?? ""}</td>
            <td className="text-right">{fmt(base?.priceCents ?? 0)}</td>
          </tr>
          {state.selectedAddonIds.map((id) => {
            const a = state.addons.find((x) => x.id === id);
            return a ? (
              <tr key={id}>
                <td className="py-1">{a.name}</td>
                <td className="text-right">+{fmt(a.priceCents)}</td>
              </tr>
            ) : null;
          })}
        </tbody>
      </table>
      <div className="border-t pt-4 space-y-1 text-sm">
        <div className="flex justify-between">
          <span>Subtotal</span>
          <span>{fmt(subtotal)}</span>
        </div>
        {state.discountEnabled && (
          <div className="flex justify-between">
            <span>Discount ({state.discountRate}%)</span>
            <span>-{fmt(discountCents)}</span>
          </div>
        )}
        {state.taxEnabled && (
          <div className="flex justify-between">
            <span>
              {state.taxName} ({state.taxRate}%)
            </span>
            <span>{fmt(taxCents)}</span>
          </div>
        )}
        <div className="flex justify-between font-black text-lg pt-2 border-t">
          <span>Total Due</span>
          <span>{fmt(total)}</span>
        </div>
      </div>
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────
export default function App() {
  const [state, setState] = useState<AppState>(loadState);

  // Persist every state change to localStorage
  useEffect(() => {
    saveState(state);
  }, [state]);

  const update = useCallback(
    (patch: Partial<AppState>) => setState((prev) => ({ ...prev, ...patch })),
    [],
  );

  const updateBase = (id: string, field: keyof BaseService, raw: string) => {
    setState((prev) => ({
      ...prev,
      baseServices: prev.baseServices.map((b) =>
        b.id === id
          ? {
              ...b,
              [field]:
                field === "priceCents"
                  ? Math.round(Number.parseFloat(raw) * 100)
                  : raw,
            }
          : b,
      ),
    }));
  };

  const updateAddon = (id: string, field: keyof Addon, raw: string) => {
    setState((prev) => ({
      ...prev,
      addons: prev.addons.map((a) =>
        a.id === id
          ? {
              ...a,
              [field]:
                field === "priceCents"
                  ? Math.round(Number.parseFloat(raw) * 100)
                  : raw,
            }
          : a,
      ),
    }));
  };

  const toggleAddon = (id: string) => {
    setState((prev) => ({
      ...prev,
      selectedAddonIds: prev.selectedAddonIds.includes(id)
        ? prev.selectedAddonIds.filter((x) => x !== id)
        : [...prev.selectedAddonIds, id],
    }));
  };

  const totals = calcTotals(state);

  return (
    // min-h-screen flex flex-col: keeps footer pinned at bottom
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* ══ HEADER NAV ══════════════════════════════════════ */}
      <nav className="bg-white border-b border-slate-200 shadow-sm print:hidden">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center gap-x-6 gap-y-2">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 text-white p-1.5 rounded-lg">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                aria-hidden="true"
              >
                <title>QuoteFlow logo</title>
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z"
                />
              </svg>
            </div>
            <span className="text-lg font-black text-slate-800 whitespace-nowrap">
              TIGOY.com | QuoteFlow
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-5 flex-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-semibold text-slate-600 hover:text-indigo-600 transition-colors"
                data-ocid={`nav.${link.label.toLowerCase().replace(/\s+/g, "_")}_link`}
              >
                {link.label}
              </a>
            ))}
          </div>
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest whitespace-nowrap">
            Internal Estimator v1.0
          </span>
        </div>
      </nav>

      {/* ══ TOP AD BANNER ═══════════════════════════════════ */}
      <AdBanner ad={TOP_AD} />

      {/* ══ MAIN CONTENT ════════════════════════════════════ */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-8 print:hidden">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* ─ LEFT: Service Selection ─ */}
          <div className="lg:col-span-2 space-y-8">
            {/* Client Info */}
            <section className="bg-white rounded-2xl border border-slate-200 shadow-card p-6">
              <h2 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">
                Client Information{" "}
                <span className="normal-case font-normal">(Optional)</span>
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label
                    className="block text-sm font-semibold text-slate-600 mb-1"
                    htmlFor="clientName"
                  >
                    Client Name
                  </label>
                  <input
                    id="clientName"
                    type="text"
                    placeholder="e.g. John Smith"
                    value={state.clientName}
                    onChange={(e) => update({ clientName: e.target.value })}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                    data-ocid="client.name_input"
                  />
                </div>
                <div>
                  <label
                    className="block text-sm font-semibold text-slate-600 mb-1"
                    htmlFor="clientAddress"
                  >
                    Project Address
                  </label>
                  <input
                    id="clientAddress"
                    type="text"
                    placeholder="e.g. 123 Main St, City"
                    value={state.clientAddress}
                    onChange={(e) => update({ clientAddress: e.target.value })}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                    data-ocid="client.address_input"
                  />
                </div>
              </div>
            </section>

            {/* 1. Primary Service */}
            <section>
              <h2 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">
                1. Primary Service
                <span className="ml-2 normal-case font-normal text-slate-300">
                  (click name or price to edit)
                </span>
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {state.baseServices.map((svc, i) => {
                  const selected = state.selectedBaseId === svc.id;
                  return (
                    <div key={svc.id} className="relative">
                      <input
                        type="radio"
                        name="base"
                        id={svc.id}
                        checked={selected}
                        onChange={() => update({ selectedBaseId: svc.id })}
                        className="sr-only peer"
                        data-ocid={`base_service.radio.${i + 1}`}
                      />
                      <label
                        htmlFor={svc.id}
                        className={`block p-6 bg-white border-2 rounded-2xl cursor-pointer transition-all ${
                          selected
                            ? "border-indigo-600 bg-indigo-50"
                            : "border-slate-200 hover:border-indigo-300"
                        }`}
                      >
                        <span className="block font-bold text-slate-800 mb-1">
                          <InlineEdit
                            value={svc.name}
                            onSave={(v) => updateBase(svc.id, "name", v)}
                          />
                        </span>
                        <span className="block text-xs text-slate-500 mb-2">
                          <InlineEdit
                            value={svc.desc}
                            onSave={(v) => updateBase(svc.id, "desc", v)}
                          />
                        </span>
                        <span className="block font-black text-indigo-600">
                          $
                          <InlineEdit
                            value={(svc.priceCents / 100).toFixed(2)}
                            onSave={(v) => updateBase(svc.id, "priceCents", v)}
                            isNumber
                          />
                        </span>
                      </label>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* 2. Add-ons */}
            <section>
              <h2 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">
                2. Add-ons
                <span className="ml-2 normal-case font-normal text-slate-300">
                  (click name or price to edit)
                </span>
              </h2>
              <div className="space-y-3">
                {state.addons.map((addon, i) => {
                  const checked = state.selectedAddonIds.includes(addon.id);
                  return (
                    <div
                      key={addon.id}
                      className={`flex items-center gap-4 p-4 bg-white border rounded-2xl transition-all ${
                        checked
                          ? "border-indigo-400 bg-indigo-50"
                          : "border-slate-200"
                      }`}
                    >
                      <input
                        type="checkbox"
                        id={addon.id}
                        checked={checked}
                        onChange={() => toggleAddon(addon.id)}
                        className="w-5 h-5 accent-indigo-600 flex-shrink-0"
                        data-ocid={`addon.checkbox.${i + 1}`}
                      />
                      <label
                        htmlFor={addon.id}
                        className="flex-1 font-semibold text-slate-700 cursor-pointer min-w-0"
                      >
                        <InlineEdit
                          value={addon.name}
                          onSave={(v) => updateAddon(addon.id, "name", v)}
                        />
                      </label>
                      <span className="font-bold text-slate-400 flex-shrink-0">
                        +$
                        <InlineEdit
                          value={(addon.priceCents / 100).toFixed(2)}
                          onSave={(v) => updateAddon(addon.id, "priceCents", v)}
                          isNumber
                        />
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* 3. Tax & Discount */}
            <section className="bg-white rounded-2xl border border-slate-200 shadow-card p-6">
              <h2 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">
                3. Tax &amp; Discounts
              </h2>
              <div className="space-y-4">
                {/* Tax row */}
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      id="taxToggle"
                      checked={state.taxEnabled}
                      onChange={(e) => update({ taxEnabled: e.target.checked })}
                      className="w-5 h-5 accent-indigo-600"
                      data-ocid="tax.toggle"
                    />
                    <label
                      htmlFor="taxToggle"
                      className="text-sm font-semibold text-slate-700 cursor-pointer"
                    >
                      Apply{" "}
                      <InlineEdit
                        value={state.taxName}
                        onSave={(v) => update({ taxName: v })}
                        className="font-semibold"
                      />
                    </label>
                  </div>
                  <div className="flex items-center gap-1 text-sm font-semibold text-slate-600">
                    <InlineEdit
                      value={state.taxRate}
                      onSave={(v) =>
                        update({ taxRate: Number.parseFloat(v) || 0 })
                      }
                      isNumber
                    />{" "}
                    %
                  </div>
                </div>
                {/* Discount row */}
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      id="discountToggle"
                      checked={state.discountEnabled}
                      onChange={(e) =>
                        update({ discountEnabled: e.target.checked })
                      }
                      className="w-5 h-5 accent-indigo-600"
                      data-ocid="discount.toggle"
                    />
                    <label
                      htmlFor="discountToggle"
                      className="text-sm font-semibold text-slate-700 cursor-pointer"
                    >
                      First-time Customer Discount
                    </label>
                  </div>
                  <div className="flex items-center gap-1 text-sm font-semibold text-slate-600">
                    <InlineEdit
                      value={state.discountRate}
                      onSave={(v) =>
                        update({ discountRate: Number.parseFloat(v) || 0 })
                      }
                      isNumber
                    />{" "}
                    %
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* ─ RIGHT: Live Invoice Sidebar ─ */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-[1.5rem] border border-slate-100 shadow-elevated p-6 lg:sticky lg:top-6">
              <div className="border-b border-slate-100 pb-4 mb-4">
                <h3 className="text-lg font-black text-slate-800">
                  Estimate Summary
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Quote valid for 30 days
                </p>
                {state.clientName && (
                  <p className="text-xs font-semibold text-slate-600 mt-1 truncate">
                    {state.clientName}
                  </p>
                )}
              </div>

              {/* Dynamic line items */}
              <div
                className="space-y-2 mb-4 min-h-[60px]"
                data-ocid="invoice.line_items"
              >
                {(() => {
                  const b = state.baseServices.find(
                    (x) => x.id === state.selectedBaseId,
                  );
                  return b ? (
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-600 truncate pr-2">
                        {b.name}
                      </span>
                      <span className="font-bold text-slate-800 flex-shrink-0">
                        {fmt(b.priceCents)}
                      </span>
                    </div>
                  ) : null;
                })()}
                {state.selectedAddonIds.map((id) => {
                  const a = state.addons.find((x) => x.id === id);
                  return a ? (
                    <div key={id} className="flex justify-between text-sm">
                      <span className="text-slate-600 truncate pr-2">
                        {a.name}
                      </span>
                      <span className="font-bold text-slate-800 flex-shrink-0">
                        +{fmt(a.priceCents)}
                      </span>
                    </div>
                  ) : null;
                })}
                {state.selectedAddonIds.length === 0 && (
                  <p className="text-xs text-slate-300 italic">
                    No add-ons selected
                  </p>
                )}
              </div>

              {/* Totals */}
              <div className="border-t border-dashed border-slate-200 pt-4 space-y-1.5">
                <div className="flex justify-between text-sm text-slate-500">
                  <span>Subtotal</span>
                  <span className="font-semibold">{fmt(totals.subtotal)}</span>
                </div>
                {state.discountEnabled && (
                  <div className="flex justify-between text-sm text-green-600">
                    <span>Discount ({state.discountRate}%)</span>
                    <span className="font-semibold">
                      &ndash;{fmt(totals.discountCents)}
                    </span>
                  </div>
                )}
                {state.taxEnabled && (
                  <div className="flex justify-between text-sm text-slate-500">
                    <span>
                      {state.taxName} ({state.taxRate}%)
                    </span>
                    <span className="font-semibold">
                      {fmt(totals.taxCents)}
                    </span>
                  </div>
                )}
                <div
                  className="flex justify-between items-center pt-2 border-t border-slate-100"
                  data-ocid="invoice.total"
                >
                  <span className="font-black text-slate-800">Total Due</span>
                  <AnimatedTotal cents={totals.total} />
                </div>
              </div>

              {/* Action Buttons */}
              <button
                type="button"
                onClick={() => window.print()}
                className="w-full mt-6 bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white font-bold py-3 rounded-2xl transition-all"
                data-ocid="invoice.print_button"
              >
                Generate PDF Quote
              </button>

              <button
                type="button"
                onClick={() => {
                  const b = state.baseServices.find(
                    (x) => x.id === state.selectedBaseId,
                  );
                  const addonLines = state.selectedAddonIds
                    .map((id) => state.addons.find((x) => x.id === id))
                    .filter((a): a is Addon => !!a)
                    .map((a) => `\u2022 ${a.name}: ${fmt(a.priceCents)}`)
                    .join("\n");
                  const lines = [
                    "*Quote from TIGOY.com | QuoteFlow*",
                    state.clientName ? `Client: ${state.clientName}` : null,
                    "",
                    `*${b?.name ?? ""}:* ${fmt(b?.priceCents ?? 0)}`,
                    addonLines || null,
                    "",
                    `Subtotal: ${fmt(totals.subtotal)}`,
                    state.discountEnabled
                      ? `Discount: \u2013${fmt(totals.discountCents)}`
                      : null,
                    state.taxEnabled
                      ? `${state.taxName}: ${fmt(totals.taxCents)}`
                      : null,
                    `*Total Due: ${fmt(totals.total)}*`,
                    "",
                    "_Quote valid for 30 days_",
                  ]
                    .filter((l): l is string => l !== null)
                    .join("\n");
                  navigator.clipboard
                    .writeText(lines)
                    .then(() => alert("Copied! Paste into WhatsApp."))
                    .catch(() =>
                      alert("Copy failed \u2014 please copy manually."),
                    );
                }}
                className="w-full mt-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3 rounded-2xl transition-all text-sm"
                data-ocid="invoice.copy_whatsapp_button"
              >
                \uD83D\uDCCB Copy for WhatsApp
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Print-only template (invisible on screen) */}
      <PrintTemplate state={state} />

      {/* ══ BOTTOM AD BANNER ════════════════════════════════ */}
      <AdBanner ad={BOTTOM_AD} />

      {/* ══ FOOTER ══════════════════════════════════════════ */}
      <footer className="bg-white border-t border-slate-200 print:hidden">
        <div className="max-w-6xl mx-auto px-4 py-4 flex flex-wrap justify-center gap-6">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-slate-500 hover:text-indigo-600 transition-colors"
              data-ocid={`footer.${link.label.toLowerCase().replace(/\s+/g, "_")}_link`}
            >
              {link.label}
            </a>
          ))}
        </div>
        <div className="border-t border-slate-100 py-3 text-center text-xs text-slate-400">
          &copy; 2025 TIGOY.com | Hubcity.com. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
