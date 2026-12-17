import type { ReactNode } from "react";

const TOKEN =
  /(\/\/[^\n]*)|("(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\.)*`)|\b(import|from|export|default|function|return|const|true|false)\b|(<\/?[A-Z][\w.]*|\/>)/g;
const KIND = ["", "tok-comment", "tok-string", "tok-keyword", "tok-tag"];

/** A few colors for the snippets on this page. Not a general highlighter. */
export function highlight(code: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of code.matchAll(TOKEN)) {
    const at = m.index ?? 0;
    if (at > last) out.push(code.slice(last, at));
    const group = m.findIndex((g, i) => i > 0 && g !== undefined);
    out.push(
      <span key={at} className={KIND[group]}>
        {m[0]}
      </span>,
    );
    last = at + m[0].length;
  }
  out.push(code.slice(last));
  return out;
}
