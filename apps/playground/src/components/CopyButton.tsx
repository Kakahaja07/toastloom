import { useEffect, useRef, useState } from "react";
import { CopyIcon, TickCircleIcon } from "../icons/Icons.jsx";

export function CopyButton({ text, label = "Copy", className }: { text: string; label?: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <button
      type="button"
      className={className ?? "copy"}
      onClick={async () => {
        await navigator.clipboard?.writeText(text);
        setCopied(true);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setCopied(false), 1500);
      }}
    >
      {copied ? <TickCircleIcon size={16} /> : <CopyIcon size={16} />}
      <span>{copied ? "Copied" : label}</span>
    </button>
  );
}
