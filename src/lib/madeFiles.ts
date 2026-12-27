import type { Conversation } from "@/src/types/chat";

export interface MadeFile { path: string; name: string; at: number }

/** The files a tool gives back. */
export const filesOf = (r: unknown) => { const f = (r as { files?: unknown } | undefined)?.files; return Array.isArray(f) ? f.map(String) : []; };

/** The conversations without these files: they were deleted. A file made again under the same name comes back by itself. */
export function withoutFiles(list: Conversation[], paths: string[]): Conversation[] {
  const gone = new Set(paths);
  const has = (r: unknown) => filesOf(r).some((f) => gone.has(f.replace(/\\/g, "/")));
  return list.map((c) => !c.messages.some((m) => m.toolCalls?.some((t) => has(t.result))) ? c : {
    ...c, messages: c.messages.map((m) => !m.toolCalls?.some((t) => has(t.result)) ? m : {
      ...m, toolCalls: m.toolCalls.map((t) => !has(t.result) ? t : { ...t, result: { ...(t.result as object), files: filesOf(t.result).filter((f) => !gone.has(f.replace(/\\/g, "/"))) } as typeof t.result }),
    }),
  });
}

/** The files made in the conversations, the last one first, each one once. */
export function madeFiles(list: Conversation[]): MadeFile[] {
  const last = new Map<string, number>();
  for (const c of list)
    for (const m of c.messages)
      for (const t of m.toolCalls ?? [])
        for (const f of filesOf(t.result)) {
          const path = f.replace(/\\/g, "/"), at = m.createdAt || c.updatedAt;
          if (at > (last.get(path) ?? 0)) last.set(path, at);
        }
  return [...last].map(([path, at]) => ({ path, name: path.split("/").pop()!, at })).sort((a, b) => b.at - a.at);
}
