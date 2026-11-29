"use client";

import { useEffect, useRef, useState } from "react";
import { sandboxChat, type PPage } from "@/lib/platform";

export interface ChatMsg { from: "bot" | "user"; text: string; quick?: { title: string; payload: string }[] }
interface Sess { step: string; productId?: string; size?: string; color?: string; qty?: number; area?: string; total?: number }

const money = (n: number) => `BDT ${Number(n).toLocaleString("en-IN")}`;

/** Local demo engine — mirrors the backend tap flow so the sandbox works offline.
 *  Shared by the owner dashboard test chat and the Page Agent onboarding test step. */
export function localReply(page: PPage, s: Sess, input: { payload?: string; text?: string }): ChatMsg[] {
  const out: ChatMsg[] = [];
  const send = (text: string, quick?: { title: string; payload: string }[]) => out.push({ from: "bot", text, quick });
  const prod = (id?: string) => page.products.find((p) => p.ID === id);
  const split = (v?: string) => String(v || "").split(",").map((x) => x.trim()).filter(Boolean);
  const formal = page.config.tone === "formal";
  const list = () => send(page.config.welcome, page.products.map((p) => ({ title: p.Name, payload: `PRODUCT_${p.ID}` })));
  const qty = () => { s.step = "qty"; send("Koyta niben?", [1, 2, 3].map((q) => ({ title: String(q), payload: `QTY_${q}` }))); };
  const color = (p: any) => { const cs = split(p?.Color); if (cs.length) { s.step = "color"; send("Color select korun:", cs.map((c) => ({ title: c, payload: `COLOR_${c}` }))); } else qty(); };
  const p = input.payload;
  if (p) {
    if (p === "LIST") list();
    else if (p.startsWith("PRODUCT_")) { const x = prod(p.slice(8)); if (x) { s.productId = x.ID; send(`${x.Name}\nPrice: ${money(x.Price)}${x.OldPrice ? ` (age chilo ${money(x.OldPrice)})` : ""}\nStock: ${x.Stock}`, [{ title: "Order Now", payload: `ORDER_${x.ID}` }, { title: "Other Products", payload: "LIST" }]); } }
    else if (p.startsWith("ORDER_")) { const x = prod(p.slice(6)); if (x) { s.productId = x.ID; const ss = split(x.Size); if (ss.length <= 1) { s.size = ss[0] || "Standard"; color(x); } else { s.step = "size"; send("Size select korun:", ss.map((z) => ({ title: z, payload: `SIZE_${z}` }))); } } }
    else if (p.startsWith("SIZE_")) { s.size = p.slice(5); color(prod(s.productId)); }
    else if (p.startsWith("COLOR_")) { s.color = p.slice(6); qty(); }
    else if (p.startsWith("QTY_")) { s.qty = Number(p.slice(4)); s.step = "area"; send("Delivery area select korun:", [{ title: "Dhaka Inside", payload: "AREA_inside" }, { title: "Dhaka Outside", payload: "AREA_outside" }]); }
    else if (p.startsWith("AREA_")) { s.area = p.slice(5); const x = prod(s.productId)!; const d = s.area === "inside" ? page.config.deliveryInside : page.config.deliveryOutside; s.total = x.Price * (s.qty || 1) + d; s.step = "confirm"; send(`Order Summary:\n${x.Name} | ${s.size || ""} ${s.color || ""} x${s.qty || 1}\nPrice: ${money(x.Price * (s.qty || 1))}\nDelivery: ${money(d)}\nTotal COD: ${money(s.total)}`, [{ title: "✓ Confirm Order", payload: "CONFIRM" }, { title: "✗ Cancel", payload: "CANCEL" }]); }
    else if (p === "CONFIRM") { s.step = "delivery"; send("Order confirm korte apnar naam, phone number ar full address ta ek message e likhun. Sudhu eitukui type korte hobe."); }
    else if (p === "CANCEL") { Object.keys(s).forEach((k) => delete (s as any)[k]); s.step = "start"; send("Order cancel kora hoyeche. Abar dekhte chaile product tap korun."); }
    return out;
  }
  const text = (input.text || "").trim();
  if (s.step === "delivery") {
    const phone = (text.match(/01\d{9}/) || [""])[0];
    if (!phone) { send("Phone number ta pelam na apu/bhaiya. 01 diye shuru 11 digit number shoho naam ar address ta abar likhun."); return out; }
    const total = s.total || 0; Object.keys(s).forEach((k) => delete (s as any)[k]); s.step = "done";
    send(`Order confirm hoyeche!\nTotal COD: ${money(total)} — delivery man ke payment korben.\nDhonnobad!`);
    return out;
  }
  if (["hi", "hello", "salam", "price", "dam"].includes(text.toLowerCase())) { list(); return out; }
  const ex = page.examples.find((e) => text.toLowerCase().includes(e.Question.replace("?", "").split(" ")[0].toLowerCase()));
  send(ex ? ex.Answer : formal ? "Ek minute, seller ke janiye dicchi." : "Ek minute apu/bhaiya, seller ke check kore janacchi.");
  return out;
}

/** Tap-first sandbox chat for one Page. Tries the platform API first,
 *  falls back to the local engine. onInteract fires on every buyer action. */
export default function SandboxChat({ page, onInteract, localOnly }: { page: PPage; onInteract?: () => void; localOnly?: boolean }) {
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
