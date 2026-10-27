"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { P, PFONT, PSERIF, PRADIUS } from "@/lib/partnerTheme";
import { Card, Stat, Tag, H, Eyebrow, Muted, Tabs, Button, DownloadButton, euro, fmtDate } from "@/components/partner/kit";
import { getPartnerProperty, savePropertyFinancials, STATUS_META, MILESTONE_TYPE_LABEL } from "@/lib/partners";
import { marksFromProperties, markPaid, paymentsToCsv, downloadCsv } from "@/lib/partnerPayments";

const SCHED_TONE = { received: "green", due: "amber", upcoming: "muted" };
const SCHED_LABEL = { received: "Received", due: "Due", upcoming: "Upcoming" };
const MS_TONE = { done: P.green, "in-progress": P.blue, upcoming: P.line };
// Units table columns: Unit · Beds · Size · Rent · Current value · Projected value · Occupier · Status
const UNIT_COLS = "1.3fr 0.6fr 0.7fr 0.9fr 1fr 1fr 1.2fr 0.8fr";

export default function PartnerPropertyDetail() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [tab, setTab] = useState("detail");
  const [marks, setMarks] = useState(new Set());
  useEffect(() => {
    getPartnerProperty(id).then((d) => {
      setData(d);
      // Build the marks Set from just this one property; same shape as the
      // all-portfolio helper expects.
      setMarks(marksFromProperties(d?.property ? [d.property] : []));
    });
  }, [id]);
  const toggleMark = async (pid) => {
    const next = !marks.has(pid);
    const applied = await markPaid(pid, next);
    setMarks((prev) => { const s = new Set(prev); if (applied) s.add(pid); else s.delete(pid); return s; });
  };
  if (!data) return <Muted>Loading…</Muted>;

  const { property: p, documents } = data;
  if (!p) return (
    <div>
      <Link href="/partner/portfolio" style={{ color: P.muted, fontSize: 13, textDecoration: "none" }}>← Portfolio</Link>
      <Card style={{ marginTop: 16 }}><Muted>This property isn&apos;t in your portfolio.</Muted></Card>
    </div>
  );

  const meta = STATUS_META[p.status] || {};
  const growth = p.currentValue ? ((p.projectedValue - p.currentValue) / p.currentValue) * 100 : 0;
  const combined = p.monthlyRent + p.monthlyOptionFee;
  const units = p.units || [];
  const isDev = units.length > 0;
  const occupiedUnits = units.filter((u) => u.occupier).length;

  const TABS = [
    { id: "detail", label: "Detail" },
    ...(isDev ? [{ id: "units", label: "Units", count: units.length }] : []),
    { id: "schedule", label: "Payment schedule", count: (p.paymentSchedule || []).length },
    { id: "milestones", label: "Milestones & activity" },
    { id: "documents", label: "Documents", count: documents.length },
  ];

  return (
    <div>
      <Link href="/partner/portfolio" style={{ color: P.muted, fontSize: 13, textDecoration: "none" }}>← Portfolio</Link>

      {/* Header */}
      <div style={{ display: "flex", gap: 18, alignItems: "flex-start", margin: "12px 0 22px", flexWrap: "wrap" }}>
        <div style={{ width: 160, height: 108, borderRadius: 2, background: p.tone || P.greenTint, overflow: "hidden", flexShrink: 0, border: `1px solid ${P.lineSoft}` }}>
          {p.photo && /* eslint-disable-next-line @next/next/no-img-element */ <img src={p.photo} alt={p.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />}
        </div>
        <div style={{ flex: 1, minWidth: 240 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
            <Eyebrow>{p.type}</Eyebrow><Tag tone={meta.tone}>{meta.label}</Tag>
          </div>
          <H size={28} as="h1">{p.name}</H>
          <Muted size={13.5} style={{ marginTop: 4 }}>
            {p.town}, Co. {p.county} · {p.beds}
            {isDev
              ? ` · ${units.length} unit${units.length === 1 ? "" : "s"}${occupiedUnits ? ` · ${occupiedUnits} occupied` : ""}`
              : ` · Occupier: ${p.occupier || "–"}`}
          </Muted>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <Button variant="ghost" size="sm" href={`/partner/portfolio/${p.id}/pl`}>P&amp;L statement</Button>
          <Button variant="ghost" size="sm" href={`mailto:partners@ownhomely.com?subject=${encodeURIComponent(`Partner enquiry, ${p.name}`)}&body=${encodeURIComponent(`Hi Homely team,\n\nRegarding ${p.name} (${p.town}, Co. ${p.county}):\n\n[Your question here]\n`)}`}>Email the Homely team</Button>
        </div>
      </div>

      {/* KPIs */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 12, marginBottom: 24 }}>
        <Stat label="Current value" value={euro(p.currentValue, { compact: true })} delta={`${growth >= 0 ? "+" : ""}${growth.toFixed(1)}%`} />
        <Stat label="Projected value" value={euro(p.projectedValue, { compact: true })} sub="At option exercise" />
        <Stat label="Yield" value={`${p.yieldPct}%`} sub="Per annum" />
        <Stat label="Income to date" value={euro(p.incomeToDate)} />
      </div>

      <Tabs tabs={TABS} active={tab} onChange={setTab} />

      {tab === "detail" && (
        <>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }} className="pt-cols">
          <Card>
            <Eyebrow color={P.muted}>Contracted income</Eyebrow>
            <div style={{ marginTop: 12 }}>
              <Row label="Occupier" value={p.occupier || "–"} />
              <Row label="Monthly rent" value={p.monthlyRent ? `${euro(p.monthlyRent)}/mo` : "–"} />
              <Row label="Monthly purchase option payment" value={p.monthlyOptionFee ? `${euro(p.monthlyOptionFee)}/mo` : "–"} />
              <Row label="Combined monthly" value={combined ? `${euro(combined)}/mo` : "–"} strong />
              <Row label="Upfront payment" value={euro(p.upfrontPayment)} />
              <Row label="Income to date" value={euro(p.incomeToDate)} />
              <Row label="Total expected income" value={euro(p.expectedIncome)} last />
            </div>
          </Card>
          <Card>
            <Eyebrow color={P.muted}>Asset & terms</Eyebrow>
            <div style={{ marginTop: 12 }}>
              <Row label="Current value" value={euro(p.currentValue)} />
              <Row label="Projected value" value={euro(p.projectedValue)} />
              <Row label="Projected growth" value={`${growth >= 0 ? "+" : ""}${growth.toFixed(1)}%`} />
              <Row label="Outstanding loan" value={euro(p.loanAmount)} />
              <Row label="Net equity" value={euro(p.currentValue - (p.loanAmount || 0))} strong />
              <Row label="Loan-to-value" value={`${p.currentValue ? ((p.loanAmount || 0) / p.currentValue * 100).toFixed(1) : "0"}%`} />
              <Row label="Yield (p.a.)" value={`${p.yieldPct}%`} />
              <Row label="Term" value={p.termMonths ? `${p.termMonths} months` : "–"} />
              <Row label="Start date" value={fmtDate(p.startDate)} />
              <Row label="Last updated" value={fmtDate(p.lastUpdate)} last />
            </div>
          </Card>
          <style>{`@media (max-width: 760px){ .pt-cols { grid-template-columns: 1fr !important; } }`}</style>
        </div>
        <FinancingCard property={p} />
        </>
      )}

      {tab === "units" && (
        <Card pad={0} style={{ overflow: "hidden" }}>
          <div style={{ overflowX: "auto" }}>
            <div style={{ minWidth: 760 }}>
              <div style={{ display: "grid", gridTemplateColumns: UNIT_COLS, gap: 12, padding: "12px 18px", borderBottom: `1px solid ${P.line}`, fontSize: 10.5, fontWeight: 700, color: P.muted }}>
                <span>Unit</span><span>Beds</span><span>Size</span><span style={{ textAlign: "right" }}>Rent / mo</span><span style={{ textAlign: "right" }}>Current value</span><span style={{ textAlign: "right" }}>Projected value</span><span>Occupier</span><span style={{ textAlign: "right" }}>Status</span>
              </div>
              {units.map((u, i) => {
                const unitStatus = STATUS_META[u.status] || { label: u.status, tone: "muted" };
                return (
                  <div key={u.id || i} style={{ display: "grid", gridTemplateColumns: UNIT_COLS, gap: 12, padding: "13px 18px", borderTop: i ? `1px solid ${P.lineSoft}` : "none", alignItems: "center" }}>
                    <span style={{ fontSize: 13.5, fontWeight: 600, color: P.ink, fontFamily: PSERIF }}>{u.name || `Unit ${i + 1}`}</span>
                    <span style={{ fontSize: 12.5, color: P.body }}>{u.beds || "–"}</span>
                    <span style={{ fontSize: 12.5, color: P.body }}>{u.sizeSqm != null ? `${u.sizeSqm} m²` : "–"}</span>
                    <span style={{ textAlign: "right", fontFamily: PSERIF, fontSize: 14, color: P.ink }}>{u.rent != null ? `€${Math.round(u.rent).toLocaleString("en-IE")}` : "–"}</span>
                    <span style={{ textAlign: "right", fontFamily: PSERIF, fontSize: 14, color: P.ink }}>{u.currentValue != null ? euro(u.currentValue, { compact: true }) : "–"}</span>
                    <span style={{ textAlign: "right", fontFamily: PSERIF, fontSize: 14, color: P.ink }}>{u.projectedValue != null ? euro(u.projectedValue, { compact: true }) : "–"}</span>
                    <span style={{ fontSize: 12.5, color: u.occupier ? P.ink : P.muted, fontWeight: u.occupier ? 500 : 400 }}>{u.occupier || "Vacant"}</span>
                    <span style={{ textAlign: "right" }}><Tag tone={unitStatus.tone}>{unitStatus.label}</Tag></span>
                  </div>
                );
              })}
              {units.some((u) => u.currentValue != null || u.projectedValue != null) && (
                <div style={{ display: "grid", gridTemplateColumns: UNIT_COLS, gap: 12, padding: "13px 18px", borderTop: `2px solid ${P.line}`, alignItems: "center", background: P.greenTint }}>
                  <span style={{ fontSize: 12, fontWeight: 700, color: P.ink }}>Development total</span>
                  <span /><span /><span />
                  <span style={{ textAlign: "right", fontFamily: PSERIF, fontSize: 14, fontWeight: 700, color: P.green }}>{euro(p.currentValue, { compact: true })}</span>
                  <span style={{ textAlign: "right", fontFamily: PSERIF, fontSize: 14, fontWeight: 700, color: P.green }}>{euro(p.projectedValue, { compact: true })}</span>
                  <span /><span />
                </div>
              )}
            </div>
          </div>
          {units.length === 0 && <div style={{ padding: 22 }}><Muted>No units added to this development yet.</Muted></div>}
        </Card>
      )}

      {tab === "schedule" && (
        <>
          {(p.paymentSchedule || []).length > 0 && (
            <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 10 }}>
              <Button variant="ghost" size="sm" onClick={() => {
                const rows = p.paymentSchedule.map((s) => ({ ...s, propertyName: p.name }));
                const date = new Date().toISOString().slice(0, 10);
                downloadCsv(`homely-${p.id}-payments-${date}.csv`, paymentsToCsv(rows, { includeProperty: false, marks }));
              }}>Download CSV</Button>
            </div>
          )}
          <Card pad={0} style={{ overflow: "hidden" }}>
            {(p.paymentSchedule || []).length === 0 ? (
              <div style={{ padding: 22 }}><Muted>No scheduled payments, this property isn&apos;t generating income yet.</Muted></div>
            ) : (
              <div style={{ overflowX: "auto" }}>
                <div style={{ minWidth: 560 }}>
                  <ScheduleHead />
                  {p.paymentSchedule.slice().sort((a, b) => (a.date < b.date ? 1 : -1)).map((s) => {
                    const marked = marks.has(s.id);
                    const effective = marked ? "received" : s.status;
                    const toggle = () => toggleMark(s.id);
                    return (
                      <div key={s.id} style={{ display: "grid", gridTemplateColumns: "1fr 2fr 1fr 1.3fr", gap: 12, padding: "13px 18px", borderTop: `1px solid ${P.lineSoft}`, alignItems: "center" }}>
                        <span style={{ fontSize: 12.5, color: P.body }}>{fmtDate(s.date)}</span>
                        <span style={{ fontSize: 13.5, color: P.ink }}>{s.label}</span>
                        <span style={{ textAlign: "right", fontFamily: PSERIF, fontSize: 14.5, color: P.ink }}>{euro(s.amount)}</span>
                        <span style={{ textAlign: "right", display: "inline-flex", flexDirection: "column", alignItems: "flex-end", gap: 4 }}>
                          <Tag tone={SCHED_TONE[effective]}>{SCHED_LABEL[effective]}</Tag>
                          {marked ? (
                            <button type="button" onClick={toggle} title="Click to undo"
                              style={{ background: "none", border: "none", padding: 0, color: P.muted, fontSize: 10.5, fontWeight: 500, cursor: "pointer", fontFamily: "inherit" }}>You marked · undo</button>
                          ) : s.status !== "received" ? (
                            <button type="button" onClick={toggle}
                              style={{ background: "none", border: "none", padding: 0, color: P.green, fontSize: 11, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>Mark paid</button>
                          ) : null}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </Card>
        </>
      )}

      {tab === "milestones" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }} className="pt-cols">
          <Card>
            <Eyebrow color={P.muted}>Milestones</Eyebrow>
            <div style={{ marginTop: 16 }}>
              {p.milestones.map((m, i) => {
                const last = i === p.milestones.length - 1;
                const ring = MS_TONE[m.status] || P.line;
                return (
                  <div key={m.id} style={{ display: "flex", gap: 14, position: "relative", paddingBottom: last ? 0 : 18 }}>
                    {!last && <div style={{ position: "absolute", left: 8, top: 18, bottom: 0, width: 2, background: m.status === "done" ? P.green : P.lineSoft }} />}
                    <div style={{ width: 18, height: 18, borderRadius: 2, flexShrink: 0, marginTop: 1, background: m.status === "upcoming" ? "#fff" : ring, border: `2px solid ${ring}`, display: "grid", placeItems: "center", zIndex: 1 }}>
                      {m.status === "done" && <span style={{ color: "#fff", fontSize: 10, fontWeight: 900, lineHeight: 1 }}>✓</span>}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
                        <span style={{ fontSize: 13.5, fontWeight: 600, color: m.status === "upcoming" ? P.muted : P.ink }}>{m.label}</span>
                        <span style={{ fontSize: 12, color: P.muted }}>{fmtDate(m.date)}</span>
                      </div>
                      <span style={{ fontSize: 11.5, color: m.status === "in-progress" ? P.blue : P.muted }}>{MILESTONE_TYPE_LABEL[m.type] || "Milestone"}{m.status === "in-progress" ? " · in progress" : ""}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
          <Card>
            <Eyebrow color={P.muted}>Recent activity</Eyebrow>
            <div style={{ marginTop: 12 }}>
              {(p.activity || []).length === 0 && <Muted>No recent activity.</Muted>}
              {(p.activity || []).map((a, i) => (
                <div key={a.id} style={{ display: "flex", gap: 11, padding: "10px 0", borderTop: i ? `1px solid ${P.lineSoft}` : "none" }}>
                  <span style={{ width: 7, height: 7, borderRadius: 2, background: P.green, marginTop: 6, flexShrink: 0 }} />
                  <div><div style={{ fontSize: 12.8, color: P.ink, lineHeight: 1.45 }}>{a.text}</div><div style={{ fontSize: 11, color: P.muted, marginTop: 2 }}>{fmtDate(a.date)}</div></div>
                </div>
              ))}
            </div>
          </Card>
          <style>{`@media (max-width: 760px){ .pt-cols { grid-template-columns: 1fr !important; } }`}</style>
        </div>
      )}

      {tab === "documents" && (
        <Card pad={0} style={{ overflow: "hidden" }}>
          {documents.length === 0 ? (
            <div style={{ padding: 22 }}><Muted>No documents for this property yet.</Muted></div>
          ) : documents.map((d, i) => (
            <div key={d.id} style={{ display: "flex", alignItems: "center", gap: 13, padding: "14px 18px", borderTop: i ? `1px solid ${P.lineSoft}` : "none" }}>
              <div style={{ width: 34, height: 34, borderRadius: PRADIUS.sm, background: P.greenTint, color: P.greenDeep, display: "grid", placeItems: "center", flexShrink: 0, fontSize: 10.5, fontWeight: 700 }}>PDF</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13.5, fontWeight: 600, color: P.ink }}>{d.title}</div>
                <div style={{ fontSize: 11.5, color: P.muted }}>{d.category} · {fmtDate(d.date)} · {d.size}</div>
              </div>
              <DownloadButton path={d.storagePath} />
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}

// Partner-entered financing for this property — equity / debt / price paid, all
// optional. Saved to the partner's own financials table (visible only to them +
// the Homely team); never affects the staff-managed valuation figures.
function FinancingCard({ property }) {
  const [equity, setEquity] = useState(property.equity ?? "");
  const [debt, setDebt] = useState(property.debt ?? "");
  const [pricePaid, setPricePaid] = useState(property.pricePaid ?? "");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const [err, setErr] = useState(null);

  const save = async () => {
    setMsg(null); setErr(null); setBusy(true);
    try {
      const { ok, error, simulated } = await savePropertyFinancials(property.partnerPropertyId, { equity, debt, pricePaid });
      if (!ok) { setErr(error || "Couldn't save your financing."); return; }
      setMsg(simulated ? "Preview only — not saved." : "Saved.");
    } finally { setBusy(false); }
  };

  const finInp = { width: "100%", padding: "9px 11px", borderRadius: 2, border: `1px solid ${P.line}`, fontSize: 13.5, fontFamily: PFONT, color: P.ink, background: P.surface, boxSizing: "border-box" };
  return (
    <Card style={{ marginTop: 16 }}>
      <Eyebrow color={P.muted}>Your financing</Eyebrow>
      <p style={{ fontSize: 12.5, color: P.muted, margin: "6px 0 14px" }}>Your own figures for this property — all optional, and visible only to you and the Homely team.</p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 12 }}>
        <FinField label="Equity (€)"><input style={finInp} type="number" value={equity} onChange={(e) => setEquity(e.target.value)} placeholder="e.g. 120000" /></FinField>
        <FinField label="Debt (€)"><input style={finInp} type="number" value={debt} onChange={(e) => setDebt(e.target.value)} placeholder="e.g. 180000" /></FinField>
        <FinField label="Price paid (€)"><input style={finInp} type="number" value={pricePaid} onChange={(e) => setPricePaid(e.target.value)} placeholder="e.g. 300000" /></FinField>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 14, flexWrap: "wrap" }}>
        <Button variant="primary" size="sm" onClick={save} disabled={busy}>{busy ? "Saving…" : "Save financing"}</Button>
        {msg && <span style={{ fontSize: 12.5, color: P.green }}>{msg}</span>}
        {err && <span style={{ fontSize: 12.5, color: "#B04A3F" }}>{err}</span>}
      </div>
    </Card>
  );
}

function FinField({ label, children }) {
  return (
    <label style={{ display: "block" }}>
      <span style={{ fontSize: 11, fontWeight: 600, color: P.muted, marginBottom: 5, display: "block" }}>{label}</span>
      {children}
    </label>
  );
}

function Row({ label, value, strong, last }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", gap: 12, padding: "10px 0", borderBottom: last ? "none" : `1px solid ${P.lineSoft}` }}>
      <span style={{ fontSize: 13, color: P.muted }}>{label}</span>
      <span style={{ fontSize: 13.5, fontWeight: strong ? 700 : 600, color: strong ? P.green : P.ink }}>{value}</span>
    </div>
  );
}

function ScheduleHead() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr 1fr 1.3fr", gap: 12, padding: "12px 18px", fontSize: 10.5, fontWeight: 700, color: P.muted }}>
      <span>Date</span><span>Description</span><span style={{ textAlign: "right" }}>Amount</span><span style={{ textAlign: "right" }}>Status</span>
    </div>
  );
}
