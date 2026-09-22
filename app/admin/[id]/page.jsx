"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Pill } from "@/components/ui/kit";
import { C, FONT, FONT_DISPLAY, RADIUS } from "@/lib/theme";
import { STAGES, stageMeta, stageIndex, checkRequirements, REQUIREMENT_LABEL } from "@/lib/data/lifecycle";
import { getCustomer, setCustomerStage, assignProperty, setMoveIn, setPlan, reviewCustomerDoc, customerCtx, STAGE_TONE, getCustomerMessages, sendAdminMessage } from "@/lib/admin";
import { getHomes } from "@/lib/homes";
import { getPropertyOwners } from "@/lib/partnersAdmin";
import { REQUIRED_ITEMS, STATUS_META } from "@/lib/documents";
import { HOME_PREFERENCES } from "@/lib/data/profile";

export default function AdminCustomer() {
  const { id } = useParams();
  const [c, setC] = useState(null);
  const [homes, setHomes] = useState([]);
  const [log, setLog] = useState([]);
  const [messages, setMessages] = useState([]);
  const [reply, setReply] = useState("");
  const [pp, setPp] = useState(null); // property & plan draft (saved on demand)
  const [ppSaved, setPpSaved] = useState(false);
  const [owners, setOwners] = useState({});

  const refresh = () => getCustomer(id).then(setC);
  useEffect(() => { refresh(); getHomes().then(setHomes); getCustomerMessages(id).then(setMessages); getPropertyOwners().then(setOwners); }, [id]);
  // Seed the draft from the record when the customer loads / changes (not on
  // every refresh, so in-progress edits aren't clobbered).
  useEffect(() => {
    if (c) {
      const isCustom = !c.assignedHomeId && !!c.assignedProperty; // a home they chose (off-catalogue)
      setPp({
        assignedHomeId: c.assignedHomeId || (isCustom ? "__own__" : ""),
        assignedLabel: isCustom ? c.assignedProperty : "",
        moveInDate: c.moveInDate || "", rent: c.plan?.rent ?? "", termMonths: c.plan?.termMonths ?? "", estValue: c.plan?.estValue ?? "",
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [c?.id]);
  if (!c) return null;

  const ctx = customerCtx(c);
  const idx = stageIndex(c.stage);
  const d = pp || {};
  const addLog = (text) => setLog((l) => [{ text, at: new Date() }, ...l]);

  const trySetStage = async (target) => {
    if (target === c.stage) return;
    const req = checkRequirements(target, ctx);
    if (!req.ok) return; // button is disabled; guarded anyway
    await setCustomerStage(id, target);
    addLog(`Stage set to "${stageMeta(target).label}"`);
    refresh();
  };
  const setPpField = (patch) => setPp((p) => ({ ...(p || {}), ...patch }));
  const savePropertyPlan = async () => {
    if (!pp) return;
    const num = (v) => (v === "" || v == null ? null : Number(v));
    const isCustom = pp.assignedHomeId === "__own__";
    const homeId = isCustom ? null : (pp.assignedHomeId || null);
    const home = homes.find((x) => x.id === homeId);
    const label = isCustom ? (pp.assignedLabel || null) : (home ? `${home.name}, ${(home.town || "").split(",")[0]}` : null);
    await assignProperty(id, homeId, label);
    await setMoveIn(id, pp.moveInDate || null);
    await setPlan(id, { rent: num(pp.rent), termMonths: num(pp.termMonths), estValue: num(pp.estValue) });
    addLog(`Saved property & plan${label ? ` · ${label}` : ""}${pp.moveInDate ? ` · move-in ${pp.moveInDate}` : ""}`);
    setPpSaved(true); setTimeout(() => setPpSaved(false), 2500);
    refresh();
  };
  const reviewDoc = async (itemId, status) => { await reviewCustomerDoc(id, itemId, status); addLog(`${status === "accepted" ? "Accepted" : "Rejected"} a document`); refresh(); };
  const sendReply = async () => { const t = reply.trim(); if (!t) return; setReply(""); setMessages(await sendAdminMessage(id, t)); addLog("Replied to customer"); };

  const input = { width: "100%", padding: "9px 12px", borderRadius: RADIUS.md, border: "1px solid #DDDEDF", fontFamily: FONT, fontSize: 13.5, background: "#fff", color: C.ink };

  return (
    <div>
      <Link href="/admin" style={{ fontSize: 13, color: C.muted, textDecoration: "none" }}>← All customers</Link>

      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, margin: "12px 0 20px", flexWrap: "wrap" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ width: 48, height: 48, borderRadius: 4, background: C.green, color: "#fff", display: "grid", placeItems: "center", fontWeight: 700, fontFamily: FONT_DISPLAY }}>{c.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}</div>
          <div>
            <div style={{ fontFamily: FONT_DISPLAY, fontSize: 22, fontWeight: 600, color: C.navy }}>{c.name}</div>
            <div style={{ fontSize: 13, color: C.muted }}>{c.email} · {c.phone}</div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <Pill tone={STAGE_TONE[c.stage]}>{stageMeta(c.stage).label}</Pill>
          {c.live && <Link href="/account" style={{ fontSize: 12.5, fontWeight: 600, color: C.green, textDecoration: "none" }}>Open their account →</Link>}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.7fr 1fr", gap: 18, alignItems: "start" }} className="hm-admin-grid">
        {/* Left column */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {/* Manage stage */}
          <Panel title="Journey stage" hint={c.live ? "Drives this customer's live account" : undefined}>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {STAGES.map((s, i) => {
                const active = s.id === c.stage;
                const req = checkRequirements(s.id, ctx);
                const blocked = !req.ok && !active;
                return (
                  <button key={s.id} type="button" disabled={blocked} onClick={() => trySetStage(s.id)}
                    style={{ display: "flex", alignItems: "center", gap: 12, textAlign: "left", padding: "11px 13px", borderRadius: RADIUS.md, cursor: blocked ? "not-allowed" : "pointer", fontFamily: FONT,
                      border: `1px solid ${active ? C.green : "#E6E7E8"}`, background: active ? C.greenTint : "#fff", opacity: blocked ? 0.55 : 1 }}>
                    <span style={{ width: 22, height: 22, borderRadius: 999, flexShrink: 0, display: "grid", placeItems: "center", background: i < idx ? C.green : active ? C.green : "#fff", border: `2px solid ${i <= idx ? C.green : "#D7D8D9"}` }}>
                      {i < idx ? <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5"/></svg> : active ? <span style={{ width: 7, height: 7, borderRadius: 999, background: "#fff" }} /> : <span style={{ fontSize: 10.5, color: C.muted, fontWeight: 700 }}>{i + 1}</span>}
                    </span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 14, fontWeight: 600, color: C.navy }}>{s.label}</div>
                      {blocked && <div style={{ fontSize: 11.5, color: C.danger }}>Needs {req.missing.map((k) => REQUIREMENT_LABEL[k]).join(", ")}</div>}
                    </div>
                    {active && <Pill tone="ok">Current</Pill>}
                  </button>
                );
              })}
            </div>
          </Panel>

          {/* Property + plan */}
          <Panel title="Property & plan">
            <Field label="Assigned property">
              <select value={d.assignedHomeId || ""} onChange={(e) => setPpField({ assignedHomeId: e.target.value })} style={input}>
                <option value="">— none —</option>
                <optgroup label="Our homes">
                  {homes.map((h) => <option key={h.id} value={h.id}>{h.name}, {(h.town || "").split(",")[0]} ({h.status})</option>)}
                </optgroup>
                <option value="__own__">+ A home they chose (enter address)…</option>
              </select>
              {d.assignedHomeId === "__own__" && (
                <input style={{ ...input, marginTop: 8 }} value={d.assignedLabel || ""} onChange={(e) => setPpField({ assignedLabel: e.target.value })} placeholder="Address of the home they found, e.g. 14 Oak Rise, Maynooth, Co. Kildare" />
              )}
              {d.assignedHomeId !== "__own__" && !d.assignedHomeId && c.assignedProperty && <div style={{ fontSize: 11.5, color: C.muted, marginTop: 4 }}>Currently: {c.assignedProperty}</div>}
              {c.assignedHomeId && owners[c.assignedHomeId]?.owner && (
                <div style={{ fontSize: 11.5, color: C.muted, marginTop: 4 }}>Owner: <span style={{ color: C.ink, fontWeight: 600 }}>{owners[c.assignedHomeId].owner}</span></div>
              )}
            </Field>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <Field label="Move-in date"><input type="date" value={d.moveInDate || ""} onChange={(e) => setPpField({ moveInDate: e.target.value })} style={input} /></Field>
              <Field label="Monthly rent (€)"><input type="number" value={d.rent ?? ""} onChange={(e) => setPpField({ rent: e.target.value })} style={input} placeholder="—" /></Field>
              <Field label="Term (months)"><input type="number" value={d.termMonths ?? ""} onChange={(e) => setPpField({ termMonths: e.target.value })} style={input} placeholder="—" /></Field>
              <Field label="Estimated value (€)"><input type="number" value={d.estValue ?? ""} onChange={(e) => setPpField({ estValue: e.target.value })} style={input} placeholder="—" /></Field>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 4, flexWrap: "wrap" }}>
              <button type="button" onClick={savePropertyPlan} disabled={!pp} style={{ background: C.green, color: "#fff", border: "none", borderRadius: RADIUS.md, padding: "9px 16px", fontSize: 13, fontWeight: 600, cursor: pp ? "pointer" : "not-allowed", fontFamily: FONT }}>Save changes</button>
              {ppSaved && <span style={{ fontSize: 12.5, color: C.green, fontWeight: 600 }}>✓ Saved</span>}
              <span style={{ fontSize: 11.5, color: C.muted }}>A property + move-in date are needed to mark “Moved in”.</span>
            </div>
          </Panel>

          {/* Documents review — accept/reject each item */}
          <Panel title="Documents" hint={`${c.docs.done} of ${c.docs.total} accepted`}>
            <div style={{ height: 8, background: "#EDEEEF", borderRadius: 999, overflow: "hidden", marginBottom: 12 }}>
              <div style={{ height: "100%", width: `${(c.docs.done / c.docs.total) * 100}%`, background: C.green }} />
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              {REQUIRED_ITEMS.map((item, i) => {
                const st = c.docStatusMap?.[item.id] || "needed";
                const meta = STATUS_META[st] || STATUS_META.needed;
                return (
                  <div key={item.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, padding: "8px 0", borderBottom: i < REQUIRED_ITEMS.length - 1 ? "1px solid #F1F2F3" : "none" }}>
                    <span style={{ fontSize: 13, color: C.ink, flex: 1, minWidth: 0 }}>{item.name}</span>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
                      <Pill tone={meta.tone}>{meta.label}</Pill>
                      {st !== "accepted" && <MiniBtn onClick={() => reviewDoc(item.id, "accepted")}>Accept</MiniBtn>}
                      {(st === "review" || st === "accepted") && <MiniBtn danger onClick={() => reviewDoc(item.id, "rejected")}>Reject</MiniBtn>}
                    </div>
                  </div>
                );
              })}
            </div>
          </Panel>

          {/* Messages */}
          <Panel title="Messages" hint={c.live ? "Shown in the customer's account" : undefined}>
            <div style={{ display: "flex", flexDirection: "column", gap: 8, maxHeight: 280, overflowY: "auto", marginBottom: 12 }}>
              {messages.length === 0 && <div style={{ fontSize: 12.5, color: C.muted }}>No messages yet.</div>}
              {messages.map((m, i) => {
                const staff = m.from === "advisor";
                return (
                  <div key={i} style={{ display: "flex", justifyContent: staff ? "flex-end" : "flex-start" }}>
                    <div style={{ maxWidth: "80%", background: staff ? C.green : "#F1F2F3", color: staff ? "#fff" : C.ink, borderRadius: 12, padding: "8px 12px", fontSize: 13, lineHeight: 1.45 }}>
                      {m.text}
                    </div>
                  </div>
                );
              })}
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <input value={reply} onChange={(e) => setReply(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") sendReply(); }}
                aria-label="Reply to customer" placeholder="Reply as advisor…"
                style={{ flex: 1, padding: "9px 12px", borderRadius: RADIUS.md, border: "1px solid #DDDEDF", fontFamily: FONT, fontSize: 13, background: "#fff" }} />
              <button type="button" onClick={sendReply} disabled={!reply.trim()} style={{ background: reply.trim() ? C.green : "#DDDEDF", color: "#fff", border: "none", borderRadius: RADIUS.md, padding: "9px 16px", fontSize: 13, fontWeight: 600, cursor: reply.trim() ? "pointer" : "not-allowed", fontFamily: FONT }}>Send</button>
            </div>
          </Panel>
        </div>

        {/* Right column */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <Panel title="Summary">
            <Row k="Home search" v={c.homePreference ? HOME_PREFERENCES[c.homePreference].label : "Not chosen yet"} />
            <Row k="Applied for" v={c.appliedProperty || "—"} />
            <Row k="Household income" v={`€${(c.income || 0).toLocaleString("en-IE")}`} />
            <Row k="Move-in date" v={c.moveInDate ? new Date(c.moveInDate).toLocaleDateString("en-IE") : "—"} />
            <Row k="Last active" v={new Date(c.lastActive).toLocaleDateString("en-IE")} last />
          </Panel>

          <Panel title="Quick actions">
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <ActionBtn onClick={() => addLog("Message sent to customer")}>Message customer</ActionBtn>
              <ActionBtn onClick={() => addLog("Reminder sent: upload documents")}>Send document reminder</ActionBtn>
              <ActionBtn onClick={() => addLog("Viewing invite sent")}>Invite to a viewing</ActionBtn>
            </div>
          </Panel>

          <Panel title="Activity">
            {log.length === 0 ? <div style={{ fontSize: 12.5, color: C.muted }}>No changes yet this session.</div> : (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {log.map((e, i) => (
                  <div key={i} style={{ fontSize: 12.5, color: C.body }}>
                    <span style={{ color: C.muted }}>{e.at.toLocaleTimeString("en-IE", { hour: "2-digit", minute: "2-digit" })}</span> · {e.text}
                  </div>
                ))}
              </div>
            )}
          </Panel>
        </div>
      </div>

      <style>{`@media (max-width: 820px){ .hm-admin-grid{ grid-template-columns: 1fr !important; } }`}</style>
    </div>
  );
}

function Panel({ title, hint, children }) {
  return (
    <div style={{ background: "#fff", border: "1px solid #E6E7E8", borderRadius: RADIUS.lg, padding: 18 }}>
      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 14 }}>
        <span style={{ fontFamily: FONT_DISPLAY, fontSize: 16, fontWeight: 600, color: C.navy }}>{title}</span>
        {hint && <span style={{ fontSize: 12, color: C.muted }}>{hint}</span>}
      </div>
      {children}
    </div>
  );
}
function Field({ label, children }) {
  return (
    <label style={{ display: "block", marginBottom: 12 }}>
      <span style={{ fontSize: 12, fontWeight: 600, color: C.body, display: "block", marginBottom: 5 }}>{label}</span>
      {children}
    </label>
  );
}
function Row({ k, v, last }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: last ? "none" : "1px solid #F1F2F3" }}>
      <span style={{ fontSize: 13, color: C.muted }}>{k}</span>
      <span style={{ fontSize: 13, color: C.ink, fontWeight: 500 }}>{v}</span>
    </div>
  );
}
function ActionBtn({ children, onClick }) {
  return <button type="button" onClick={onClick} style={{ width: "100%", textAlign: "left", background: "#fff", border: "1px solid #E6E7E8", borderRadius: RADIUS.md, padding: "10px 12px", fontSize: 13, cursor: "pointer", fontFamily: FONT, color: C.ink }}>{children}</button>;
}
function MiniBtn({ children, onClick, danger }) {
  return <button type="button" onClick={onClick} style={{ background: "none", border: `1px solid ${danger ? "#E7B7AF" : "#CBD8CF"}`, color: danger ? "#B04A3F" : C.green, borderRadius: 999, padding: "3px 9px", fontSize: 11.5, fontWeight: 600, cursor: "pointer", fontFamily: FONT }}>{children}</button>;
}
