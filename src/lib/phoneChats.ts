import { useEffect, useRef } from "react";
import type { Conversation } from "@/src/types/chat";

const filesOf = (r: unknown) => { const f = (r as { files?: unknown } | undefined)?.files; return Array.isArray(f) ? f.map(String) : []; };
const brief = (c: Conversation, live: boolean) => ({
  id: c.id, title: c.title, at: c.updatedAt,
  messages: c.messages.map((m) => {
    if (m.role === "user") return { role: m.role, text: m.content, sent: m.attachments?.map((a) => a.name) };
    const working = live && m.status === "streaming", step = working ? m.toolCalls?.filter((t) => t.status === "running").at(-1) : undefined;
    return {
      role: m.role, text: [m.content, m.error].filter(Boolean).join("\n\n"), files: [...new Set((m.toolCalls ?? []).flatMap((t) => filesOf(t.result)))],
      state: working ? "working" : m.status === "error" ? "error" : m.status === "stopped" ? "stopped" : "done", doing: step?.progress || step?.displayName || "",
    };
  }),
});

/** The conversations of this window, shown on the phone of the user while one is connected. `answered`: a question was answered there. */
export function usePhoneChats(list: Conversation[], live: boolean, answered: (id: string) => void) {
  const now = useRef({ list, live, answered });
  now.current = { list, live, answered };
  const on = useRef(false), sent = useRef(new Map<string, Conversation>()), wasLive = useRef(false), timer = useRef(0);
  const push = async () => {
    timer.current = 0;
    if (!on.current) return;
    const { list, live } = now.current, had = sent.current;
    // The end of an answer changes its state, also when no word came.
    const chats = list.filter((c) => had.get(c.id) !== c || (wasLive.current !== live && c.messages.at(-1)?.status === "streaming"));
    if (!chats.length && had.size === list.length) return void (wasLive.current = live);
    const r = await fetch("/api/phone/chats", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ids: list.map((c) => c.id), chats: chats.map((c) => brief(c, live)) }) }).then((x) => x.json()).catch(() => null);
    if (r?.on) (sent.current = new Map(list.map((c) => [c.id, c]))), (wasLive.current = live);
    else if (r) (on.current = false), sent.current.clear();
  };
  const soon = () => { timer.current ||= window.setTimeout(() => void push(), 700); };
  useEffect(() => { if (on.current) soon(); }, [list, live]);
  useEffect(() => {
    const news = new EventSource("/api/phone/news");
    news.onmessage = (m) => {
      const e = JSON.parse(m.data);
      if (e.type === "phone_ready") (on.current = true), sent.current.clear(), soon();
      else if (e.type === "phone_answer") now.current.answered(String(e.id));
    };
    return () => news.close();
  }, []);
}
