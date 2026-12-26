import { useEffect, useState } from "react";
import { Check, Smartphone, X } from "lucide-react";
import { Button } from "@/src/components/ui/button";

interface Came { name: string; path: string; from: string }

/** Files sent from the phone: added to the message when the user wants. */
export function FromPhone() {
  const [list, setList] = useState<Came[]>([]);
  useEffect(() => {
    const news = new EventSource("/api/phone/news");
    news.onmessage = (m) => {
      const e = JSON.parse(m.data);
      if (e.type === "phone_file") setList((l) => [...l.filter((x) => x.path !== e.path), e].slice(-6));
    };
    return () => news.close();
  }, []);
  const drop = (c: Came) => setList((l) => l.filter((x) => x !== c));
  const add = async (c: Came) => {
    drop(c);
    const r = await fetch(`/files/${c.path.split("/").map(encodeURIComponent).join("/")}`).catch(() => null);
    if (r?.ok) window.dispatchEvent(new CustomEvent("ordo:add-file", { detail: new File([await r.blob()], c.name, { type: r.headers.get("content-type")?.split(";")[0] ?? "" }) }));
  };
  return (
    <>
      {list.map((c) => (
        <div key={c.path} className="glass mb-2 flex items-center gap-2.5 rounded-2xl px-3.5 py-2">
          <Smartphone className="h-4 w-4 shrink-0 text-accent-text" />
          <div className="min-w-0 flex-1">
            <p dir="auto" className="truncate text-xs font-medium text-foreground">{c.name}</p>
            <p dir="auto" className="truncate text-[11px] text-subtle-foreground">From {c.from} · saved in uploads</p>
          </div>
          <Button size="sm" onClick={() => void add(c)}>Add to the message</Button>
          <Button variant="ghost" size="sm" aria-label="Close" onClick={() => drop(c)}><X className="h-3.5 w-3.5" /></Button>
        </div>
      ))}
    </>
  );
}

/** Shown only when a phone is connected. */
export function SendToPhone({ path }: { path: string }) {
  const [on, setOn] = useState(false), [said, setSaid] = useState("");
  useEffect(() => {
    setSaid("");
    void fetch("/api/phone").then((r) => r.json()).then((s) => setOn(Boolean(s.on && s.phones?.length))).catch(() => {});
  }, [path]);
  if (!on) return null;
  const send = async () => {
    const r = await fetch("/api/phone", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "send", path }) }).catch(() => null);
    setSaid(r?.ok ? "Sent" : "Not sent");
    setTimeout(() => setSaid(""), 2500);
  };
  return (
    <button type="button" onClick={() => void send()} className="inline-flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-md border border-border px-2.5 text-[11px] text-muted-foreground hover:bg-surface-hover hover:text-foreground">
      {said === "Sent" ? <Check className="h-3 w-3" /> : <Smartphone className="h-3 w-3" />}<span>{said || "Send to phone"}</span>
    </button>
  );
}
