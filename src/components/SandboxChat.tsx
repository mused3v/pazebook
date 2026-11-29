"use client";

import { useEffect, useRef, useState } from "react";
import { sandboxChat, type PPage } from "@/lib/platform";

export interface ChatMsg { from: "bot" | "user"; text: string; quick?: { title: string; payload: string }[] }
interface Sess { step: string; productId?: string; size?: string; color?: string; qty?: number; area?: string; total?: number; nego?: number; discountPct?: number; noticed?: boolean }

const money = (n: number) => `BDT ${Number(n).toLocaleString("en-IN")}`;

/** Same hours parser as the backend engine (mirror — keep in step). */
function parseHours(hours: string): { open: number; close: number } | null {
  const m = String(hours || "").match(/(\d{1,2})(?::\d{2})?\s*(am|pm)?\s*-\s*(\d{1,2})(?::\d{2})?\s*(am|pm)?/i);
  if (!m) return null;
  const to24 = (h: number, ap?: string) => { let n = h % 12; if ((ap || "").toLowerCase() === "pm") n += 12; return n; };
  let open: number; let close: number;
  const [, h1, ap1, h2, ap2] = m;
  if (ap1 && ap2) { open = to24(Number(h1), ap1); close = to24(Number(h2), ap2); }
  else if (ap1) { open = to24(Number(h1), ap1); close = to24(Number(h2), ap1); if (close <= open) close += 12; }
  else if (ap2) { close = to24(Number(h2), ap2); open = to24(Number(h1), ap2); if (open >= close) open -= 12; if (open < 0) open += 24; }
  else if (Number(h1) >= 13 || Number(h2) > 12) { open = Number(h1); close = Number(h2); }
  else { open = Number(h1); close = Number(h2); if (close <= open) close += 12; }
  if (close > 24) close -= 24;
  if (open === close) return null;
  return { open, close };
}

/** Local demo engine — mirrors the backend tap flow so the sandbox works offline.
 *  Shared by the owner dashboard test chat and the Page Agent onboarding test step. */
export function localReply(page: PPage, s: Sess, input: { payload?: string; text?: string }): ChatMsg[] {
  const out: ChatMsg[] = [];
  const send = (text: string, quick?: { title: string; payload: string }[]) => out.push({ from: "bot", text, quick });
  const prod = (id?: string) => page.products.find((p) => p.ID === id);
  const split = (v?: string) => String(v || "").split(",").map((x) => x.trim()).filter(Boolean);
  const formal = page.config.tone === "formal";
  /* Agent status is real, same as the backend: paused/off means no selling. */
  if (page.config.agentStatus === "paused") { send("(Agent paused — while paused, customers get no reply and no orders are taken. Resume it from your dashboard.)"); return out; }
  if (page.config.agentStatus === "off") { send("(Agent is off — turn it on from your dashboard or finish setup, then test here.)"); return out; }
  const list = () => send(page.config.welcome, page.products.map((p) => ({ title: p.Name, payload: `PRODUCT_${p.ID}` })));
  const qty = () => { s.step = "qty"; send("Koyta niben?", [1, 2, 3].map((q) => ({ title: String(q), payload: `QTY_${q}` }))); };
  const color = (p: any) => { const cs = split(p?.Color); if (cs.length) { s.step = "color"; send("Color select korun:", cs.map((c) => ({ title: c, payload: `COLOR_${c}` }))); } else qty(); };
  const p = input.payload;
  if (p) {
    if (p === "LIST" || p === "GET_STARTED") list();
    else if (p.startsWith("PRODUCT_")) { const x = prod(p.slice(8)); if (x) { s.productId = x.ID; send(`${x.Name}\nPrice: ${money(x.Price)}${x.OldPrice ? ` (age chilo ${money(x.OldPrice)})` : ""}\nStock: ${x.Stock}`, [{ title: "Order Now", payload: `ORDER_${x.ID}` }, { title: "Other Products", payload: "LIST" }]); } else list(); }
    else if (p.startsWith("ORDER_")) { const x = prod(p.slice(6)); if (x) { s.productId = x.ID; const ss = split(x.Size); if (ss.length <= 1) { s.size = ss[0] || "Standard"; color(x); } else { s.step = "size"; send("Size select korun:", ss.map((z) => ({ title: z, payload: `SIZE_${z}` }))); } } else list(); }
    else if (p.startsWith("SIZE_")) { s.size = p.slice(5); color(prod(s.productId)); }
    else if (p.startsWith("COLOR_")) { s.color = p.slice(6); qty(); }
    else if (p.startsWith("QTY_")) { s.qty = Number(p.slice(4)); s.step = "area"; send("Delivery area select korun:", [{ title: "Dhaka Inside", payload: "AREA_inside" }, { title: "Dhaka Outside", payload: "AREA_outside" }]); }
    else if (p.startsWith("AREA_")) {
      s.area = p.slice(5); const x = prod(s.productId); const cfg = page.config;
      if (!x) { list(); return out; }
      const subtotal = x.Price * (s.qty || 1);
      /* Config v2 — same rules as the backend engine. */
      if ((cfg.minOrder || 0) > 0 && subtotal < (cfg.minOrder || 0)) {
        s.step = "product";
        send(`Dukkhito apu/bhaiya, amader minimum order ${money(cfg.minOrder || 0)}. Apnar ekhon kar total ${money(subtotal)} — quantity barale ba boro product nile order korte parben.`, page.products.map((y) => ({ title: y.Name, payload: `PRODUCT_${y.ID}` })));
        return out;
      }
      let d = s.area === "inside" ? cfg.deliveryInside : cfg.deliveryOutside;
      const free = (cfg.freeDeliveryAbove || 0) > 0 && subtotal >= (cfg.freeDeliveryAbove || 0);
      if (free) d = 0;
      const discountAmt = s.discountPct ? Math.round((subtotal * s.discountPct) / 100) : 0;
      s.total = subtotal - discountAmt + d; s.step = "confirm";
      const eta = s.area === "inside" ? cfg.deliveryEtaInside : cfg.deliveryEtaOutside;
      const lines = [
        "Order Summary:",
        `${x.Name} | ${s.size || ""} ${s.color || ""} x${s.qty || 1}`,
        `Price: ${money(subtotal)}`,
        ...(discountAmt > 0 ? [`Discount (${s.discountPct}%): -${money(discountAmt)}`] : []),
        free ? `Delivery: FREE (${money(cfg.freeDeliveryAbove || 0)}+ order e free delivery)` : `Delivery: ${money(d)}`,
        ...(eta ? [`Delivery time: ${eta}`] : []),
        ...(s.area === "outside" && (cfg.advanceOutside || 0) > 0 ? [`Advance: ${money(cfg.advanceOutside || 0)} bKash e pathate hobe${cfg.bkashNumber ? ` (${cfg.bkashNumber})` : ""} — baki taka delivery te COD.`] : []),
        `Total COD: ${money(s.total)}`,
      ];
      if (cfg.upsell) { const o = page.products.find((y) => y.ID !== x.ID && y.Stock > 0); if (o) lines.push(`Sathe oneke ${o.Name} (${money(o.Price)}) o ney — chaile pore add korte parben.`); }
      send(lines.join("\n"), [{ title: "✓ Confirm Order", payload: "CONFIRM" }, { title: "✗ Cancel", payload: "CANCEL" }]);
    }
    else if (p === "CONFIRM") { s.step = "delivery"; send("Order confirm korte apnar naam, phone number ar full address ta ek message e likhun. Sudhu eitukui type korte hobe."); }
    else if (p === "CANCEL") { Object.keys(s).forEach((k) => delete (s as any)[k]); s.step = "start"; send("Order cancel kora hoyeche. Abar dekhte chaile product tap korun."); }
    return out;
  }
  const text = (input.text || "").trim();
  const lower = text.toLowerCase();
  /* Delivery step FIRST — an address is never an intent (mirror of backend). */
  if (s.step === "delivery") {
    const phone = (text.match(/01\d{9}/) || [""])[0];
    if (!phone) { send("Phone number ta pelam na apu/bhaiya. 01 diye shuru 11 digit number shoho naam ar address ta abar likhun."); return out; }
    const total = s.total || 0; Object.keys(s).forEach((k) => delete (s as any)[k]); s.step = "done";
    send(`Order confirm hoyeche!${page.config.emojiUse ? " 🎉" : ""}\nTotal COD: ${money(total)} — delivery man ke payment korben.\nDhonnobad!`);
    if (page.config.followUpMessage && (page.config.followUpMax ?? 2) > 0) send(page.config.followUpMessage);
    return out;
  }
  const stopList = Array.isArray(page.config.stopWords) ? page.config.stopWords : [];
  if (stopList.some((w) => w && lower.includes(String(w).toLowerCase()))) { Object.keys(s).forEach((k) => delete (s as any)[k]); s.step = "start"; send("Thik ache apu/bhaiya, pore lagle janaben. Dhonnobad!"); return out; }
  if (["hi", "hello", "salam", "assalamu alaikum", "price", "dam"].includes(lower)) { list(); return out; }
  /* After-hours — mirror of the backend engine. */
  const win = parseHours(page.config.hours);
  if (win && page.config.afterHoursMode !== "agent" && page.config.afterHoursMode && !s.noticed) {
    const nowH = Number(new Date().toLocaleString("en-US", { timeZone: "Asia/Dhaka", hour: "numeric", hour12: false })) % 24;
    const isOpen = win.close > win.open ? (nowH >= win.open && nowH < win.close) : (nowH >= win.open || nowH < win.close);
    if (!isOpen) {
      s.noticed = true;
      send(page.config.afterHoursMessage || `Amader shop ekhon bondho ache (${page.config.hours}). Apnar message peyechi — khola holei reply paben.`);
      if (page.config.afterHoursMode === "notice") return out;
    }
  }
  /* Config v2 typed intents — mirror of the backend engine. */
  if (lower.includes("return policy") || (/(return|refund|ferot|exchange|change)/.test(lower) && /(policy|kora|jabe|hobe|chaile|niom)/.test(lower))) {
    send(page.config.returnPolicy || "Return niye seller sorasori kotha bolben — apnar prosno ta onar kache pouchhe dilam.");
    return out;
  }
  if (/(discount|dam kom|komano|kom hobe|cashback|offer ache|ডিসকাউন্ট|ছাড়)/.test(lower)) {
    const cfg = page.config;
    if (!cfg.discountAllowed || (cfg.maxDiscountPct || 0) <= 0) send("Dukkhito apu/bhaiya, ei product e discount nei — dam fixed. Tobe quality niye nishchinto thakun.");
    else if (cfg.negotiationStyle === "flexible" && (s.nego || 0) === 0) { s.nego = 1; s.discountPct = Math.max(1, Math.ceil((cfg.maxDiscountPct || 0) / 2)); send(`Apnar jonno sorbochcho cheshta kore ${s.discountPct}% porjonto komate parbo. Er beshi amar pokkhe somvob na.`); }
    else { s.discountPct = cfg.maxDiscountPct || 0; send(`Apnar jonno sorbosheesh ${s.discountPct}% discount dite parbo — eta amar last offer.`); }
    return out;
  }
  const words = lower.split(/[^a-z0-9\u0980-\u09FF]+/).filter((w) => w.length >= 4);
  const ex = page.examples.find((e) => e.Question.toLowerCase().split(/[^a-z0-9\u0980-\u09FF]+/).filter((w) => w.length >= 4).some((w) => words.includes(w)));
  if (ex) { send(ex.Answer); return out; }
  if (page.config.fallbackMode !== "best-effort") {
    send(`Ei bishoye ami sure na apu/bhaiya — vul bolte chai na. Apnar prosno ta seller er kache pouchhe dilam${page.config.handoverPhone ? `, chaile call korun ${page.config.handoverPhone}` : ""}.`);
    return out;
  }
  send(formal ? "Ek minute, seller ke janiye dicchi." : "Ek minute apu/bhaiya, seller ke check kore janacchi.");
  return out;
}

/** Tap-first sandbox chat for one Page. Tries the platform API first,
 *  falls back to the local engine. onInteract fires on every buyer action. */
export default function SandboxChat({ page, onInteract, localOnly, externalSend }: { page: PPage; onInteract?: () => void; localOnly?: boolean; externalSend?: { text: string; nonce: number } | null }) {
  const [msgs, setMsgs] = useState<ChatMsg[]>([]);
  const [draft, setDraft] = useState("");
  const sess = useRef<Sess>({ step: "start" });
  const chatRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = chatRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [msgs]);

  useEffect(() => { sess.current = { step: "start" }; setMsgs([]); setDraft(""); }, [page.id]);

  async function act(input: { payload?: string; text?: string }, label?: string) {
    onInteract?.();
    if (label) setMsgs((m) => [...m, { from: "user", text: label }]);
    const apiReplies = localOnly ? null : await sandboxChat(page.id, input);
    if (apiReplies) {
      setMsgs((m) => [...m, ...apiReplies.map((r) => ({ from: "bot" as const, text: r.text, quick: r.quickReplies }))]);
    } else {
      setMsgs((m) => [...m, ...localReply(page, sess.current, input)]);
    }
  }

  /* Starter-question chips (owner test step) send through the same path
   * as a typed message, once per nonce. */
  const lastNonce = useRef(0);
  useEffect(() => {
    if (externalSend && externalSend.nonce !== lastNonce.current) {
      lastNonce.current = externalSend.nonce;
      act({ text: externalSend.text }, externalSend.text);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalSend]);

  return (
    <>
      <div className="chat-box" ref={chatRef}>
        {msgs.length === 0 && <p className="section-sub">Tap Start to begin the conversation.</p>}
        {msgs.map((m, i) => (
          <div key={i} className={m.from === "bot" ? "chat-msg chat-bot" : "chat-msg chat-user"}>
            <span style={{ whiteSpace: "pre-wrap" }}>{m.text}</span>
            {m.quick && (
              <span className="chat-quick">
                {m.quick.map((q) => (
                  <button key={q.payload} className="btn btn-outline btn-sm" onClick={() => act({ payload: q.payload }, q.title)}>{q.title}</button>
                ))}
              </span>
            )}
          </div>
        ))}
      </div>
      <div className="chat-composer">
        <button className="btn btn-primary chat-start" onClick={() => act({ payload: "LIST" }, "Start")}>Start</button>
        <input className="owner-input chat-input" placeholder="Type a question, or your name, phone, address at the delivery step…" value={draft}
          enterKeyHint="send"
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && draft.trim()) { act({ text: draft.trim() }, draft.trim()); setDraft(""); } }} />
        <button className="btn btn-outline chat-send" onClick={() => { if (draft.trim()) { act({ text: draft.trim() }, draft.trim()); setDraft(""); } }}>Send</button>
      </div>
    </>
  );
}
