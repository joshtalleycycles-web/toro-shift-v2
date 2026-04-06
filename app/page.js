"use client";
import { useState, useRef, useEffect, useCallback } from "react";
import { supabase } from "../lib/supabase";
import { getPaydayForDate, getPeriodRange, formatPayPeriodLabel, getCurrentPayday } from "../lib/payperiod";

// ─── THEME ────────────────────────────────────────────────────────────────────
const ACCENT = "#C9A84C";
const BG = "#0F0F0F";
const SURF = "#1A1A1A";
const BORDER = "#2A2A2A";
const MUTED = "#666";
const RED = "#C0392B";
const GREEN = "#4a9a4a";

const t = {
  app: { minHeight: "100vh", background: BG, color: "#E8E3D8", fontFamily: "'Georgia', serif" },
  hdr: { borderBottom: `1px solid ${BORDER}`, padding: "18px 20px", display: "flex", justifyContent: "space-between", alignItems: "center", position: "sticky", top: 0, background: BG, zIndex: 10 },
  hdrL: { display: "flex", alignItems: "baseline", gap: "8px" },
  title: { fontSize: "18px", fontWeight: 400, letterSpacing: "0.12em", textTransform: "uppercase", color: ACCENT, margin: 0 },
  sub: { fontSize: "10px", letterSpacing: "0.16em", textTransform: "uppercase", color: MUTED, margin: 0 },
  navWrap: { display: "flex", gap: "4px", alignItems: "center" },
  navBtn: { padding: "6px 12px", fontSize: "9px", letterSpacing: "0.16em", textTransform: "uppercase", border: `1px solid ${BORDER}`, borderRadius: "3px", cursor: "pointer", fontFamily: "'Georgia', serif", background: "transparent", color: MUTED },
  navBtnOn: { background: ACCENT, color: "#0F0F0F", borderColor: ACCENT },
  outBtn: { padding: "6px 10px", fontSize: "9px", letterSpacing: "0.12em", textTransform: "uppercase", border: `1px solid ${BORDER}`, borderRadius: "3px", cursor: "pointer", fontFamily: "'Georgia', serif", background: "transparent", color: "#444" },
  body: { maxWidth: "560px", margin: "0 auto", padding: "28px 20px 80px" },
  sec: { marginBottom: "26px" },
  lbl: { fontSize: "9px", letterSpacing: "0.24em", textTransform: "uppercase", color: MUTED, marginBottom: "12px", display: "block" },
  row: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: `1px solid ${BORDER}` },
  rowLbl: { fontSize: "13px", color: "#AAA" },
  rowVal: { fontSize: "14px", color: "#E8E3D8", fontVariantNumeric: "tabular-nums" },
  indentRow: { display: "flex", justifyContent: "space-between", padding: "8px 0 8px 14px", borderBottom: "1px solid #1c1c1c" },
  indentLbl: { fontSize: "11px", color: "#555", fontStyle: "italic" },
  indentVal: { fontSize: "12px", color: "#777", fontVariantNumeric: "tabular-nums" },
  subtotal: { display: "flex", justifyContent: "space-between", padding: "12px 0 0", borderTop: `1px solid ${BORDER}`, marginTop: "2px" },
  stLbl: { fontSize: "10px", letterSpacing: "0.18em", textTransform: "uppercase", color: ACCENT },
  stVal: { fontSize: "16px", color: ACCENT, fontVariantNumeric: "tabular-nums" },
  inp: { width: "100%", background: SURF, border: `1px solid ${BORDER}`, borderRadius: "3px", padding: "10px 12px", color: "#E8E3D8", fontSize: "14px", fontFamily: "'Georgia', serif", outline: "none", boxSizing: "border-box" },
  inpRow: { display: "flex", gap: "10px", alignItems: "center", marginBottom: "9px" },
  inpLbl: { fontSize: "11px", color: "#888", minWidth: "175px" },
  sel: { background: SURF, border: `1px solid ${BORDER}`, borderRadius: "3px", padding: "10px 12px", color: "#E8E3D8", fontSize: "13px", fontFamily: "'Georgia', serif", outline: "none", width: "100%" },
  ta: { width: "100%", background: SURF, border: `1px solid ${BORDER}`, borderRadius: "3px", padding: "10px 12px", color: "#E8E3D8", fontSize: "13px", fontFamily: "'Georgia', serif", outline: "none", boxSizing: "border-box", resize: "vertical", minHeight: "80px", lineHeight: 1.6 },
  btn: { width: "100%", padding: "13px", background: ACCENT, color: "#0F0F0F", border: "none", borderRadius: "3px", fontSize: "10px", letterSpacing: "0.2em", textTransform: "uppercase", cursor: "pointer", fontFamily: "'Georgia', serif", fontWeight: "bold", marginTop: "10px" },
  btnOff: { opacity: 0.35, cursor: "not-allowed" },
  btnOut: { background: "transparent", border: `1px solid ${BORDER}`, color: MUTED, marginTop: "8px" },
  btnSave: { background: "#0d1f0d", border: "1px solid #1a3a1a", color: GREEN, marginTop: "14px" },
  btnReset: { background: "transparent", border: `1px solid #222`, color: "#444", marginTop: "6px", fontSize: "9px" },
  upZone: { border: `1px dashed ${BORDER}`, borderRadius: "4px", padding: "32px 20px", textAlign: "center", cursor: "pointer", background: SURF },
  upZoneOn: { borderColor: ACCENT },
  upIcon: { fontSize: "24px", marginBottom: "8px", display: "block", color: "#333" },
  upTxt: { fontSize: "12px", color: MUTED },
  prevImg: { width: "100%", borderRadius: "4px", border: `1px solid ${BORDER}`, display: "block" },
  tipCard: { background: "#0c0a05", border: "1px solid #251908", borderRadius: "4px", padding: "16px", marginBottom: "26px" },
  tipLbl: { fontSize: "9px", letterSpacing: "0.24em", textTransform: "uppercase", color: "#5a3a08", marginBottom: "12px", display: "block" },
  tipRow: { display: "flex", justifyContent: "space-between", alignItems: "baseline", padding: "8px 0", borderBottom: "1px solid #181208" },
  tipDept: { fontSize: "12px", color: "#B8945A" },
  tipDetail: { fontSize: "10px", color: "#3a2808", marginTop: "2px" },
  tipAmt: { fontSize: "14px", color: ACCENT, fontVariantNumeric: "tabular-nums" },
  tipTotal: { display: "flex", justifyContent: "space-between", padding: "11px 0 0" },
  tipTotalLbl: { fontSize: "10px", letterSpacing: "0.18em", textTransform: "uppercase", color: "#6a3810" },
  tipTotalVal: { fontSize: "17px", color: RED, fontVariantNumeric: "tabular-nums" },
  sumCard: { background: SURF, border: `1px solid ${BORDER}`, borderRadius: "4px", padding: "20px" },
  sumRow: { display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid #1a1a1a" },
  sumLbl: { fontSize: "12px", color: "#777" },
  sumVal: { fontSize: "13px", color: "#CCC", fontVariantNumeric: "tabular-nums" },
  sumTotal: { display: "flex", justifyContent: "space-between", padding: "14px 0 0" },
  sumTotalLbl: { fontSize: "10px", letterSpacing: "0.22em", textTransform: "uppercase", color: ACCENT },
  sumTotalVal: { fontSize: "26px", color: ACCENT, fontVariantNumeric: "tabular-nums", letterSpacing: "-0.01em" },
  err: { color: RED, fontSize: "11px", marginTop: "6px" },
  ok: { color: GREEN, fontSize: "11px", marginTop: "6px", textAlign: "center" },
  hint: { fontSize: "10px", color: "#3a3a3a", marginBottom: "12px", fontStyle: "italic" },
  // Auth
  authWrap: { minHeight: "100vh", background: BG, display: "flex", alignItems: "center", justifyContent: "center", padding: "24px" },
  authCard: { background: SURF, border: `1px solid ${BORDER}`, borderRadius: "6px", padding: "32px 28px", width: "100%", maxWidth: "360px" },
  authTitle: { fontSize: "18px", fontWeight: 400, letterSpacing: "0.14em", textTransform: "uppercase", color: ACCENT, margin: "0 0 4px" },
  authSub: { fontSize: "10px", color: MUTED, letterSpacing: "0.1em", marginBottom: "24px" },
  authInp: { width: "100%", background: BG, border: `1px solid ${BORDER}`, borderRadius: "3px", padding: "11px 13px", color: "#E8E3D8", fontSize: "14px", fontFamily: "'Georgia', serif", outline: "none", boxSizing: "border-box", marginBottom: "10px" },
  authBtn: { width: "100%", padding: "12px", background: ACCENT, color: "#0F0F0F", border: "none", borderRadius: "3px", fontSize: "10px", letterSpacing: "0.2em", textTransform: "uppercase", cursor: "pointer", fontFamily: "'Georgia', serif", fontWeight: "bold" },
  authToggle: { textAlign: "center", marginTop: "16px", fontSize: "11px", color: MUTED },
  authLink: { color: ACCENT, cursor: "pointer", textDecoration: "underline" },
  // Archive & Pay
  emptyState: { textAlign: "center", padding: "50px 0", color: MUTED, fontSize: "12px", fontStyle: "italic" },
  dateGroup: { marginBottom: "24px" },
  dateHdr: { fontSize: "9px", letterSpacing: "0.22em", textTransform: "uppercase", color: MUTED, marginBottom: "8px", paddingBottom: "6px", borderBottom: `1px solid ${BORDER}` },
  shiftCard: { background: SURF, border: `1px solid ${BORDER}`, borderRadius: "4px", marginBottom: "8px", overflow: "hidden" },
  shiftHdr: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 16px", cursor: "pointer" },
  shiftType: { fontSize: "11px", color: "#AAA", letterSpacing: "0.08em", textTransform: "uppercase" },
  shiftNet: { fontSize: "17px", color: ACCENT, fontVariantNumeric: "tabular-nums" },
  shiftBody: { padding: "0 16px 16px", borderTop: `1px solid ${BORDER}` },
  shiftDRow: { display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: "1px solid #181818", fontSize: "12px" },
  shiftDLbl: { color: "#666" },
  shiftDVal: { color: "#BBB", fontVariantNumeric: "tabular-nums" },
  shiftNotes: { marginTop: "10px", padding: "9px 11px", background: "#0d0d0d", borderRadius: "3px", fontSize: "11px", color: "#666", fontStyle: "italic", lineHeight: 1.6 },
  shiftPhoto: { width: "100%", borderRadius: "3px", marginTop: "10px", border: `1px solid ${BORDER}` },
  delBtn: { marginTop: "10px", padding: "6px 12px", fontSize: "9px", letterSpacing: "0.14em", textTransform: "uppercase", border: "1px solid #2a1010", borderRadius: "3px", cursor: "pointer", fontFamily: "'Georgia', serif", background: "transparent", color: "#6a2a2a" },
  // Pay period
  payCard: { background: SURF, border: `1px solid ${BORDER}`, borderRadius: "4px", marginBottom: "12px", overflow: "hidden" },
  payHdr: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 16px", cursor: "pointer" },
  payLabel: { fontSize: "11px", color: "#AAA", letterSpacing: "0.06em" },
  payBadge: { fontSize: "9px", letterSpacing: "0.14em", textTransform: "uppercase", padding: "3px 8px", borderRadius: "2px", background: "#1a2a0a", color: "#6aaa3a", border: "1px solid #2a4a1a" },
  payAmts: { textAlign: "right" },
  payGross: { fontSize: "11px", color: MUTED, fontVariantNumeric: "tabular-nums" },
  payNet: { fontSize: "18px", color: ACCENT, fontVariantNumeric: "tabular-nums" },
  payBody: { padding: "0 16px 16px", borderTop: `1px solid ${BORDER}` },
  payShiftRow: { display: "flex", justifyContent: "space-between", padding: "7px 0", borderBottom: "1px solid #181818", fontSize: "12px" },
  toggleRow: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: `1px solid ${BORDER}` },
  toggleLbl: { fontSize: "12px", color: "#AAA" },
  toggle: { width: "36px", height: "20px", borderRadius: "10px", border: "none", cursor: "pointer", position: "relative", transition: "background 0.2s", fontFamily: "'Georgia', serif" },
};

const fmt = (n) => (n == null || isNaN(n)) ? "—" : "$" + Number(n).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
const parseDollar = (s) => { const n = parseFloat(String(s).replace(/[^0-9.-]/g, "")); return isNaN(n) ? 0 : n; };
const fmtDateLong = (iso) => new Date(iso + "T00:00:00").toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });

async function compressImage(file, maxPx = 1200, quality = 0.72) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        if (width > maxPx || height > maxPx) {
          if (width > height) { height = Math.round(height * maxPx / width); width = maxPx; }
          else { width = Math.round(width * maxPx / height); height = maxPx; }
        }
        const canvas = document.createElement("canvas");
        canvas.width = width; canvas.height = height;
        canvas.getContext("2d").drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}

// ─── AUTH ─────────────────────────────────────────────────────────────────────
function AuthScreen({ onAuth }) {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [msg, setMsg] = useState(null);

  const submit = async () => {
    setLoading(true); setError(null); setMsg(null);
    if (mode === "login") {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setError(error.message); else onAuth(data.user);
    } else {
      const { error } = await supabase.auth.signUp({ email, password });
      if (error) setError(error.message);
      else setMsg("Check your email to confirm, then sign in.");
    }
    setLoading(false);
  };

  return (
    <div style={t.authWrap}>
      <div style={t.authCard}>
        <h1 style={t.authTitle}>Shift Earnings</h1>
        <p style={t.authSub}>{mode === "login" ? "Sign in to continue" : "Create your account"}</p>
        <input style={t.authInp} type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input style={t.authInp} type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} onKeyDown={(e) => e.key === "Enter" && submit()} />
        {error && <p style={{ ...t.err, marginBottom: "8px" }}>{error}</p>}
        {msg && <p style={{ ...t.ok, marginBottom: "8px", textAlign: "left" }}>{msg}</p>}
        <button style={t.authBtn} onClick={submit} disabled={loading}>{loading ? "Please wait…" : mode === "login" ? "Sign In" : "Create Account"}</button>
        <p style={t.authToggle}>
          {mode === "login" ? "No account? " : "Have an account? "}
          <span style={t.authLink} onClick={() => { setMode(mode === "login" ? "signup" : "login"); setError(null); setMsg(null); }}>
            {mode === "login" ? "Sign up" : "Sign in"}
          </span>
        </p>
      </div>
    </div>
  );
}

// ─── PAY PERIODS SCREEN ───────────────────────────────────────────────────────
function PayPeriodsScreen({ userId, showRunning, onToggleRunning }) {
  const [periods, setPeriods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);
  const currentPayday = getCurrentPayday();

  useEffect(() => { loadPeriods(); }, []);

  const loadPeriods = async () => {
    setLoading(true);
    const { data } = await supabase.from("shifts").select("*").eq("user_id", userId).order("shift_date", { ascending: false });
    if (!data) { setLoading(false); return; }

    // Group shifts by pay period
    const grouped = {};
    data.forEach((shift) => {
      const payday = getPaydayForDate(shift.shift_date);
      if (!grouped[payday]) grouped[payday] = [];
      grouped[payday].push(shift);
    });

    // Build period summaries
    const result = Object.entries(grouped)
      .sort(([a], [b]) => b.localeCompare(a))
      .map(([payday, shifts]) => {
        const gross = shifts.reduce((s, sh) => s + (sh.data?.grossEarnings || 0), 0);
        const net = shifts.reduce((s, sh) => s + (sh.data?.netTakeHome || 0), 0);
        const tipouts = shifts.reduce((s, sh) => s + (sh.data?.totalTipouts || 0), 0);
        return { payday, shifts, gross, net, tipouts, isOpen: payday === currentPayday };
      });

    setPeriods(result);
    setLoading(false);
  };

  if (loading) return <div style={{ padding: "50px 0", textAlign: "center", color: MUTED, fontSize: "12px" }}>Loading…</div>;
  if (periods.length === 0) return <div style={t.emptyState}>No shifts saved yet.<br />Save a shift to start tracking pay periods.</div>;

  return (
    <div>
      {/* Running total toggle */}
      <div style={{ ...t.toggleRow, marginBottom: "20px" }}>
        <span style={t.toggleLbl}>Show running total for current period</span>
        <button
          style={{ ...t.toggle, background: showRunning ? ACCENT : BORDER }}
          onClick={onToggleRunning}
        >
          <span style={{ position: "absolute", top: "3px", left: showRunning ? "18px" : "3px", width: "14px", height: "14px", borderRadius: "50%", background: showRunning ? "#0F0F0F" : "#555", transition: "left 0.2s" }} />
        </button>
      </div>

      {periods.map((period) => {
        const isOpen = expanded === period.payday;
        const showThisPeriod = period.isOpen ? showRunning : true;
        if (!showThisPeriod && period.isOpen) return null;

        return (
          <div key={period.payday} style={t.payCard}>
            <div style={t.payHdr} onClick={() => setExpanded(isOpen ? null : period.payday)}>
              <div>
                <div style={t.payLabel}>{formatPayPeriodLabel(period.payday)}</div>
                <div style={{ marginTop: "4px", display: "flex", gap: "6px", alignItems: "center" }}>
                  {period.isOpen && <span style={t.payBadge}>Current Period</span>}
                  <span style={{ fontSize: "10px", color: MUTED }}>{period.shifts.length} shift{period.shifts.length !== 1 ? "s" : ""}</span>
                </div>
              </div>
              <div style={t.payAmts}>
                <div style={t.payGross}>Gross {fmt(period.gross)}</div>
                <div style={t.payNet}>{fmt(period.net)}</div>
              </div>
            </div>

            {isOpen && (
              <div style={t.payBody}>
                <div style={{ paddingTop: "12px" }}>
                  {/* Period totals */}
                  {[
                    ["Gross Earnings", period.gross],
                    ["Total Tip-Outs", period.tipouts],
                    ["Net Take-Home", period.net],
                  ].map(([label, val]) => (
                    <div key={label} style={{ ...t.payShiftRow, ...(label === "Net Take-Home" ? { borderBottom: "none", paddingTop: "10px" } : {}), ...(label === "Total Tip-Outs" ? { color: RED } : {}) }}>
                      <span style={{ ...t.shiftDLbl, ...(label === "Net Take-Home" ? { color: ACCENT, fontSize: "11px", letterSpacing: "0.1em", textTransform: "uppercase" } : {}) }}>{label}</span>
                      <span style={{ ...t.shiftDVal, ...(label === "Net Take-Home" ? { fontSize: "18px", color: ACCENT } : {}), ...(label === "Total Tip-Outs" ? { color: RED } : {}) }}>{label === "Total Tip-Outs" ? `(${fmt(val)})` : fmt(val)}</span>
                    </div>
                  ))}

                  {/* Shift list */}
                  <div style={{ marginTop: "14px", borderTop: `1px solid ${BORDER}`, paddingTop: "12px" }}>
                    <div style={{ fontSize: "9px", letterSpacing: "0.2em", textTransform: "uppercase", color: MUTED, marginBottom: "8px" }}>Shifts This Period</div>
                    {period.shifts
                      .sort((a, b) => b.shift_date.localeCompare(a.shift_date))
                      .map((sh) => (
                        <div key={sh.id} style={{ display: "flex", justifyContent: "space-between", padding: "7px 0", borderBottom: "1px solid #181818", fontSize: "12px" }}>
                          <span style={{ color: "#666" }}>
                            {new Date(sh.shift_date + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" })} · {sh.shift_type}
                          </span>
                          <span style={{ color: ACCENT, fontVariantNumeric: "tabular-nums" }}>{fmt(sh.data?.netTakeHome)}</span>
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─── ARCHIVE SCREEN ───────────────────────────────────────────────────────────
function ArchiveScreen({ userId, onUpdate }) {
  const [shifts, setShifts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase.from("shifts").select("*").eq("user_id", userId).order("shift_date", { ascending: false }).order("created_at", { ascending: false });
    setShifts(data || []);
    setLoading(false);
  }, [userId]);

  useEffect(() => { load(); }, [load]);

  const del = async (id) => {
    if (!confirm("Delete this shift?")) return;
    await supabase.from("shifts").delete().eq("id", id);
    setShifts((p) => p.filter((s) => s.id !== id));
    onUpdate?.();
  };

  const grouped = shifts.reduce((acc, sh) => {
    if (!acc[sh.shift_date]) acc[sh.shift_date] = [];
    acc[sh.shift_date].push(sh);
    return acc;
  }, {});

  if (loading) return <div style={{ padding: "50px 0", textAlign: "center", color: MUTED, fontSize: "12px" }}>Loading…</div>;
  if (!shifts.length) return <div style={t.emptyState}>No shifts saved yet.</div>;

  return (
    <div>
      {Object.entries(grouped).map(([date, dayShifts]) => (
        <div key={date} style={t.dateGroup}>
          <div style={t.dateHdr}>{fmtDateLong(date)}</div>
          {dayShifts.map((sh) => {
            const d = sh.data;
            const open = expanded === sh.id;
            return (
              <div key={sh.id} style={t.shiftCard}>
                <div style={t.shiftHdr} onClick={() => setExpanded(open ? null : sh.id)}>
                  <div>
                    <div style={t.shiftType}>{sh.shift_type}</div>
                    <div style={{ fontSize: "10px", color: "#333", marginTop: "2px" }}>{open ? "Collapse" : "Expand"}</div>
                  </div>
                  <div style={t.shiftNet}>{fmt(d?.netTakeHome)}</div>
                </div>
                {open && (
                  <div style={t.shiftBody}>
                    <div style={{ paddingTop: "12px" }}>
                      {[
                        ["Total Sales", d?.totalSales],
                        ["Food Sales", d?.foodSales],
                        ["Liquor Sales", d?.liquorSales],
                        ["Wine by Glass", d?.wineByGlass],
                        ["Bottled Wine", d?.bottledWineNum],
                        ["Beer Sales", d?.beerSales],
                        ["Non-Cash Tips", d?.nonCashTips],
                        ["18% House Account", d?.houseAccount],
                        ["Gratuities", d?.gratuities],
                        ["Service Charges", d?.serviceCharges],
                        ["Cash Tips", d?.cashTipsNum],
                        ["Gross Earnings", d?.grossEarnings],
                        ["Runner Tip-Out", d?.runnerTipout],
                        ["Bar Tip-Out", d?.barTipout],
                        ["Server Asst Tip-Out", d?.sasTipout],
                        ["Total Tip-Outs", d?.totalTipouts],
                      ].map(([label, val]) => (
                        <div key={label} style={t.shiftDRow}>
                          <span style={t.shiftDLbl}>{label}</span>
                          <span style={{ ...t.shiftDVal, color: label.includes("Tip-Out") ? "#7a4a3a" : "#BBB" }}>{fmt(val)}</span>
                        </div>
                      ))}
                      <div style={{ ...t.shiftDRow, borderBottom: "none", paddingTop: "10px" }}>
                        <span style={{ color: ACCENT, fontSize: "10px", letterSpacing: "0.12em", textTransform: "uppercase" }}>Net Take-Home</span>
                        <span style={{ fontSize: "20px", color: ACCENT, fontVariantNumeric: "tabular-nums" }}>{fmt(d?.netTakeHome)}</span>
                      </div>
                      {sh.notes && <div style={t.shiftNotes}>{sh.notes}</div>}
                      {sh.photo_url && <img src={sh.photo_url} alt="Report" style={t.shiftPhoto} />}
                      <button style={t.delBtn} onClick={() => del(sh.id)}>Delete Record</button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

// ─── MAIN ─────────────────────────────────────────────────────────────────────
export default function App() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [view, setView] = useState("shift");
  const [showRunning, setShowRunning] = useState(true);

  const fileRef = useRef();
  const [imgSrc, setImgSrc] = useState(null);
  const [imgBase64, setImgBase64] = useState(null);
  const [extracting, setExtracting] = useState(false);
  const [extracted, setExtracted] = useState(null);
  const [extractError, setExtractError] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [cashTips, setCashTips] = useState("");
  const [bottledWine, setBottledWine] = useState("");
  const [notes, setNotes] = useState("");
  const [shiftType, setShiftType] = useState("Dinner");
  const [shiftDate, setShiftDate] = useState(new Date().toISOString().slice(0, 10));
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState(null);
  const [archiveKey, setArchiveKey] = useState(0);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => { setUser(data.session?.user || null); setAuthLoading(false); });
    supabase.auth.onAuthStateChange((_e, session) => setUser(session?.user || null));
  }, []);

  const handleFile = async (file) => {
    if (!file) return;
    const compressed = await compressImage(file);
    setImgSrc(compressed);
    setImgBase64(compressed.split(",")[1]);
    setExtracted(null);
    setExtractError(null);
  };

  const extract = async () => {
    if (!imgBase64) return;
    setExtracting(true); setExtractError(null); setExtracted(null);
    try {
      const res = await fetch("/api/extract", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ imageBase64: imgBase64 }) });
      if (!res.ok) throw new Error();
      const parsed = await res.json();
      if (parsed.error) throw new Error();
      setExtracted(parsed);
    } catch { setExtractError("Could not read the report. Try a clearer photo."); }
    finally { setExtracting(false); }
  };

  const reset = () => {
    setImgSrc(null); setImgBase64(null); setExtracted(null); setExtractError(null);
    setCashTips(""); setBottledWine(""); setNotes(""); setSaveMsg(null);
    setShiftDate(new Date().toISOString().slice(0, 10));
  };

  // Calculations
  const foodSales      = extracted ? parseDollar(extracted.food_sales) : 0;
  const liquorSales    = extracted ? parseDollar(extracted.liquor_sales) : 0;
  const totalWineSales = extracted ? parseDollar(extracted.wine_sales) : 0;
  const beerSales      = extracted ? parseDollar(extracted.beer_sales) : 0;
  const totalSales     = extracted ? parseDollar(extracted.total_sales) : 0;
  const nonCashTips    = extracted ? parseDollar(extracted.non_cash_tips) : 0;
  const houseAccount   = extracted ? parseDollar(extracted.house_account_18) : 0;
  const gratuities     = extracted ? parseDollar(extracted.gratuities) : 0;
  const serviceCharges = extracted ? parseDollar(extracted.service_charges) : 0;
  const bottledWineNum = parseDollar(bottledWine);
  const cashTipsNum    = parseDollar(cashTips);
  const wineByGlass    = Math.max(0, totalWineSales - bottledWineNum);
  const salesSum       = foodSales + liquorSales + totalWineSales + beerSales;
  const totalExtracted = nonCashTips + houseAccount + gratuities + serviceCharges;
  const grossEarnings  = totalExtracted + cashTipsNum;
  const runnerTipout   = foodSales * 0.03;
  const barTipout      = (liquorSales + wineByGlass + beerSales) * 0.07 + bottledWineNum * 0.02;
  const sasTipout      = totalSales * 0.03;
  const totalTipouts   = runnerTipout + barTipout + sasTipout;
  const netTakeHome    = grossEarnings - totalTipouts;
  const hasExtracted   = extracted !== null;

  const save = async () => {
    if (!hasExtracted || !user) return;
    setSaving(true); setSaveMsg(null);
    try {
      let photoUrl = null;
      if (imgBase64) {
        const fileName = `${user.id}/${Date.now()}.jpg`;
        const bytes = atob(imgBase64);
        const ab = new ArrayBuffer(bytes.length);
        const ia = new Uint8Array(ab);
        for (let i = 0; i < bytes.length; i++) ia[i] = bytes.charCodeAt(i);
        const blob = new Blob([ab], { type: "image/jpeg" });
        const { error: upErr } = await supabase.storage.from("shift-photos").upload(fileName, blob);
        if (!upErr) {
          const { data } = supabase.storage.from("shift-photos").getPublicUrl(fileName);
          photoUrl = data.publicUrl;
        }
      }
      const { error } = await supabase.from("shifts").insert({
        user_id: user.id,
        shift_date: shiftDate,
        shift_type: shiftType,
        pay_period: getPaydayForDate(shiftDate),
        data: { foodSales, liquorSales, totalWineSales, beerSales, totalSales, nonCashTips, houseAccount, gratuities, serviceCharges, bottledWineNum, cashTipsNum, wineByGlass, salesSum, totalExtracted, grossEarnings, runnerTipout, barTipout, sasTipout, totalTipouts, netTakeHome },
        notes: notes || null,
        photo_url: photoUrl,
      });
      if (error) throw error;
      setSaveMsg("Saved to archive.");
      setArchiveKey((k) => k + 1);
    } catch { setSaveMsg("Error saving. Please try again."); }
    finally { setSaving(false); }
  };

  if (authLoading) return <div style={{ ...t.app, display: "flex", alignItems: "center", justifyContent: "center", color: MUTED }}>Loading…</div>;
  if (!user) return <AuthScreen onAuth={setUser} />;

  return (
    <div style={t.app}>
      <div style={t.hdr}>
        <div style={t.hdrL}>
          <h1 style={t.title}>Shift Earnings</h1>
          <p style={t.sub}>Toro</p>
        </div>
        <div style={t.navWrap}>
          {["shift", "archive", "pay"].map((v) => (
            <button key={v} style={{ ...t.navBtn, ...(view === v ? t.navBtnOn : {}) }} onClick={() => setView(v)}>
              {v === "shift" ? "New" : v === "archive" ? "Archive" : "Pay"}
            </button>
          ))}
          <button style={t.outBtn} onClick={() => supabase.auth.signOut()}>Out</button>
        </div>
      </div>

      <div style={t.body}>

        {/* ── ARCHIVE ── */}
        {view === "archive" && <ArchiveScreen key={archiveKey} userId={user.id} onUpdate={() => setArchiveKey((k) => k + 1)} />}

        {/* ── PAY PERIODS ── */}
        {view === "pay" && <PayPeriodsScreen key={archiveKey} userId={user.id} showRunning={showRunning} onToggleRunning={() => setShowRunning((v) => !v)} />}

        {/* ── NEW SHIFT ── */}
        {view === "shift" && (
          <>
            {/* 01 Shift Info */}
            <div style={t.sec}>
              <span style={t.lbl}>01 — Shift Info</span>
              <div style={t.inpRow}>
                <span style={t.inpLbl}>Date</span>
                <input style={t.inp} type="date" value={shiftDate} onChange={(e) => setShiftDate(e.target.value)} />
              </div>
              <div style={t.inpRow}>
                <span style={t.inpLbl}>Shift</span>
                <select style={t.sel} value={shiftType} onChange={(e) => setShiftType(e.target.value)}>
                  <option>Lunch</option>
                  <option>Dinner</option>
                </select>
              </div>
            </div>

            {/* 02 Photo */}
            <div style={t.sec}>
              <span style={t.lbl}>02 — Server Report Photo</span>
              {!imgSrc ? (
                <div style={{ ...t.upZone, ...(dragOver ? t.upZoneOn : {}) }} onClick={() => fileRef.current.click()} onDragOver={(e) => { e.preventDefault(); setDragOver(true); }} onDragLeave={() => setDragOver(false)} onDrop={(e) => { e.preventDefault(); setDragOver(false); if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]); }}>
                  <span style={t.upIcon}>📄</span>
                  <p style={t.upTxt}>Tap to photograph or upload your Silverware report</p>
                  <input ref={fileRef} type="file" accept="image/*" capture="environment" style={{ display: "none" }} onChange={(e) => handleFile(e.target.files[0])} />
                </div>
              ) : (
                <>
                  <img src={imgSrc} alt="Report" style={t.prevImg} />
                  <button style={{ ...t.btn, ...t.btnOut }} onClick={() => { setImgSrc(null); setImgBase64(null); setExtracted(null); }}>Replace Photo</button>
                </>
              )}
              {imgSrc && <button style={{ ...t.btn, ...(extracting ? t.btnOff : {}) }} onClick={extract} disabled={extracting}>{extracting ? "Reading Report…" : "Extract Figures from Photo"}</button>}
              {extractError && <p style={t.err}>{extractError}</p>}
            </div>

            {/* 03 Manual Entries */}
            {hasExtracted && (
              <div style={t.sec}>
                <span style={t.lbl}>03 — Manual Entries</span>
                <p style={t.hint}>Enter your cash tip total and bottled wine sales from your report.</p>
                <div style={t.inpRow}><span style={t.inpLbl}>Cash Tips</span><input style={t.inp} type="number" min="0" step="0.01" placeholder="0.00" value={cashTips} onChange={(e) => setCashTips(e.target.value)} /></div>
                <div style={t.inpRow}><span style={t.inpLbl}>Bottled Wine Sales</span><input style={t.inp} type="number" min="0" step="0.01" placeholder="0.00" value={bottledWine} onChange={(e) => setBottledWine(e.target.value)} /></div>
              </div>
            )}

            {/* 04 Sales */}
            {hasExtracted && (
              <div style={t.sec}>
                <span style={t.lbl}>04 — Sales Breakdown</span>
                <div style={t.row}><span style={t.rowLbl}>Food Sales</span><span style={t.rowVal}>{fmt(foodSales)}</span></div>
                <div style={t.row}><span style={t.rowLbl}>Liquor Sales</span><span style={t.rowVal}>{fmt(liquorSales)}</span></div>
                <div style={t.row}><span style={t.rowLbl}>Wine by Glass Sales</span><span style={t.rowVal}>{fmt(wineByGlass)}</span></div>
                <div style={t.indentRow}><span style={t.indentLbl}>Bottled Wine Sales</span><span style={t.indentVal}>{bottledWineNum > 0 ? fmt(bottledWineNum) : "—"}</span></div>
                <div style={t.row}><span style={t.rowLbl}>Beer Sales</span><span style={t.rowVal}>{fmt(beerSales)}</span></div>
                <div style={{ ...t.subtotal, borderTop: "1px solid #222", paddingTop: "10px", marginBottom: "2px" }}>
                  <span style={{ ...t.stLbl, color: "#444", fontSize: "9px" }}>Category Sum</span>
                  <span style={{ ...t.stVal, color: "#444", fontSize: "13px" }}>{fmt(salesSum)}</span>
                </div>
                <div style={t.subtotal}><span style={t.stLbl}>Total Sales</span><span style={t.stVal}>{fmt(totalSales)}</span></div>
              </div>
            )}

            {/* 05 Tips */}
            {hasExtracted && (
              <div style={t.sec}>
                <span style={t.lbl}>05 — Tips from Report</span>
                {[["Non-Cash Tips", nonCashTips], ["18% House Account", houseAccount], ["Gratuities", gratuities], ["Service Charges", serviceCharges]].map(([label, val]) => (
                  <div key={label} style={t.row}><span style={t.rowLbl}>{label}</span><span style={t.rowVal}>{fmt(val)}</span></div>
                ))}
                <div style={t.row}><span style={t.rowLbl}>Cash Tips</span><span style={t.rowVal}>{cashTipsNum > 0 ? fmt(cashTipsNum) : "—"}</span></div>
                <div style={t.subtotal}><span style={t.stLbl}>Gross Earnings</span><span style={t.stVal}>{fmt(grossEarnings)}</span></div>
              </div>
            )}

            {/* 06 Tip-Outs */}
            {hasExtracted && (
              <div style={t.tipCard}>
                <span style={t.tipLbl}>06 — Tip-Outs</span>
                <div style={t.tipRow}>
                  <div><div style={t.tipDept}>Food Runner</div><div style={t.tipDetail}>3% of food sales ({fmt(foodSales)})</div></div>
                  <div style={t.tipAmt}>{fmt(runnerTipout)}</div>
                </div>
                <div style={t.tipRow}>
                  <div>
                    <div style={t.tipDept}>Bar</div>
                    <div style={t.tipDetail}>7% of liquor + wine by glass + beer ({fmt(liquorSales + wineByGlass + beerSales)})</div>
                    {bottledWineNum > 0 && <div style={t.tipDetail}>+ 2% of bottled wine ({fmt(bottledWineNum)})</div>}
                  </div>
                  <div style={t.tipAmt}>{fmt(barTipout)}</div>
                </div>
                <div style={{ ...t.tipRow, borderBottom: "none" }}>
                  <div><div style={t.tipDept}>Server Assistant</div><div style={t.tipDetail}>3% of total sales ({fmt(totalSales)})</div></div>
                  <div style={t.tipAmt}>{fmt(sasTipout)}</div>
                </div>
                <div style={t.tipTotal}>
                  <span style={t.tipTotalLbl}>Total Tip-Outs</span>
                  <span style={t.tipTotalVal}>({fmt(totalTipouts)})</span>
                </div>
              </div>
            )}

            {/* 07 Summary */}
            {hasExtracted && (
              <div style={t.sec}>
                <span style={t.lbl}>07 — Shift Summary</span>
                <div style={t.sumCard}>
                  <div style={t.sumRow}><span style={t.sumLbl}>Gross Earnings</span><span style={t.sumVal}>{fmt(grossEarnings)}</span></div>
                  <div style={t.sumRow}><span style={t.sumLbl}>Food Runner</span><span style={{ ...t.sumVal, color: "#7a4a3a" }}>({fmt(runnerTipout)})</span></div>
                  <div style={t.sumRow}><span style={t.sumLbl}>Bar</span><span style={{ ...t.sumVal, color: "#7a4a3a" }}>({fmt(barTipout)})</span></div>
                  <div style={t.sumRow}><span style={t.sumLbl}>Server Assistant</span><span style={{ ...t.sumVal, color: "#7a4a3a" }}>({fmt(sasTipout)})</span></div>
                  <div style={t.sumRow}><span style={{ ...t.sumLbl, color: RED }}>Total Tip-Outs</span><span style={{ ...t.sumVal, color: RED }}>({fmt(totalTipouts)})</span></div>
                  <div style={t.sumTotal}>
                    <span style={t.sumTotalLbl}>Net Take-Home</span>
                    <span style={t.sumTotalVal}>{fmt(netTakeHome)}</span>
                  </div>
                </div>
              </div>
            )}

            {/* 08 Notes */}
            {hasExtracted && (
              <div style={t.sec}>
                <span style={t.lbl}>08 — Shift Notes (optional)</span>
                <textarea style={t.ta} placeholder="Add any notes about this shift…" value={notes} onChange={(e) => setNotes(e.target.value)} />
              </div>
            )}

            {/* Save */}
            {hasExtracted && (
              <div style={t.sec}>
                <button style={{ ...t.btn, ...t.btnSave, ...(saving ? t.btnOff : {}) }} onClick={save} disabled={saving}>
                  {saving ? "Saving…" : "Save to Shift Archive"}
                </button>
                {saveMsg && <p style={t.ok}>{saveMsg}</p>}
                <button style={{ ...t.btn, ...t.btnReset }} onClick={reset}>Start New Shift</button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
