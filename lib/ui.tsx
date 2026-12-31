// Injected by Usin (base components, in the colors and font of the brand). Do not edit.
import { Fragment, forwardRef, useEffect, useMemo, useRef, useState, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { Link } from "react-router-dom";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { Sheet } from "./mobile";

/** Merges Tailwind classes (the last one wins). */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ------------------------------------------------------------------ buttons

type Variant = "primary" | "secondary" | "outline" | "ghost" | "danger";
type Size = "sm" | "md" | "lg" | "icon";

const VARIANTS: Record<Variant, string> = {
  primary: "bg-[var(--brand)] text-white shadow-sm shadow-[var(--brand)]/20 hover:brightness-110",
  secondary: "bg-[var(--brand)]/10 text-[var(--brand)] hover:bg-[var(--brand)]/15 dark:bg-white/10 dark:text-neutral-100 dark:hover:bg-white/15",
  outline: "border border-neutral-300 bg-white/60 text-neutral-900 hover:bg-white dark:border-neutral-700 dark:bg-neutral-900/60 dark:text-neutral-100 dark:hover:bg-neutral-900",
  ghost: "text-neutral-700 hover:bg-black/5 dark:text-neutral-200 dark:hover:bg-white/10",
  danger: "bg-red-600 text-white hover:bg-red-700",
};
const SIZES: Record<Size, string> = {
  sm: "min-h-9 px-3.5 text-sm gap-1.5",
  md: "min-h-11 px-5 text-sm gap-2",
  lg: "min-h-12 px-7 text-base gap-2",
  icon: "size-11 p-0",
};

/** Classes of a button (for a link styled as a button). */
export function buttonClass(variant: Variant = "primary", size: Size = "md", className?: string) {
  return cn(
    "inline-flex select-none items-center justify-center rounded-full font-medium transition duration-150 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)]/40 [&_svg]:size-4 [&_svg]:shrink-0",
    VARIANTS[variant],
    SIZES[size],
    className,
  );
}

function Spinner({ className }: { className?: string }) {
  return <span aria-hidden="true" className={cn("inline-block size-4 animate-spin rounded-full border-2 border-current border-r-transparent", className)} />;
}

export const Button = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size; loading?: boolean }>(
  function Button({ variant = "primary", size = "md", loading, className, children, disabled, type = "button", ...rest }, ref) {
    return (
      <button ref={ref} type={type} disabled={disabled || loading} className={buttonClass(variant, size, className)} {...rest}>
        {loading && <Spinner />}
        {children}
      </button>
    );
  },
);

/** A link (internal page or external address) that looks like a button. */
export function ButtonLink({ to, variant = "primary", size = "md", className, children, ...rest }: { to: string; variant?: Variant; size?: Size; className?: string; children: ReactNode; target?: string; rel?: string; onClick?: () => void }) {
  const cls = buttonClass(variant, size, className);
  if (/^(https?:|mailto:|tel:)/.test(to)) {
    return (
      <a href={to} className={cls} {...rest}>
        {children}
      </a>
    );
  }
  return (
    <Link to={to} className={cls} {...rest}>
      {children}
    </Link>
  );
}

// ------------------------------------------------------------------ layout

export function Container({ className, children }: { className?: string; children: ReactNode }) {
  // Same edges as the header on every screen: 80rem of content + the 1rem margins of the bars (94rem on very large
  // screens, so a big monitor is used instead of showing wide empty margins; texts keep their own reading width).
  return <div className={cn("mx-auto w-full max-w-[82rem] px-4 2xl:max-w-[96rem]", className)}>{children}</div>;
}

/** A page section with a comfortable vertical rhythm. */
export function Section({ className, children, id }: { className?: string; children: ReactNode; id?: string }) {
  return (
    <section id={id} className={cn("py-12 sm:py-20", className)}>
      <Container>{children}</Container>
    </section>
  );
}

export function Card({ className, children, onClick }: { className?: string; children: ReactNode; onClick?: () => void }) {
  return (
    <div
      onClick={onClick}
      className={cn(
        // No backdrop-blur here: it would trap any dialog (position: fixed) opened from inside the card in the card itself.
        "rounded-3xl border border-black/5 bg-white/90 shadow-sm dark:border-white/10 dark:bg-neutral-900/90",
        onClick && "cursor-pointer transition duration-150 hover:-translate-y-0.5 hover:shadow-lg active:scale-[0.99]",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function Badge({ className, children, tone = "brand" }: { className?: string; children: ReactNode; tone?: "brand" | "neutral" | "success" | "warning" | "danger" }) {
  const tones = {
    brand: "bg-[var(--brand)]/10 text-[var(--brand)] dark:bg-white/10 dark:text-neutral-100",
    neutral: "bg-black/5 text-neutral-700 dark:bg-white/10 dark:text-neutral-300",
    success: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    warning: "bg-amber-500/15 text-amber-800 dark:text-amber-300",
    danger: "bg-red-500/10 text-red-700 dark:text-red-300",
  };
  return <span className={cn("inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium [&_svg]:size-3.5", tones[tone], className)}>{children}</span>;
}

/** Placeholder of the right size while the first data loads. */
export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn("animate-pulse rounded-2xl bg-black/5 dark:bg-white/10", className)} />;
}

/** Empty list: a calm message (and an action), never a blank space. */
export function EmptyState({ title, text, action, icon }: { title: string; text?: string; action?: ReactNode; icon?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-3xl border border-dashed border-black/10 px-6 py-12 text-center dark:border-white/15">
      {icon && <span className="grid size-12 place-items-center rounded-full bg-[var(--brand)]/10 text-[var(--brand)] [&_svg]:size-6">{icon}</span>}
      <p className="font-semibold text-neutral-900 dark:text-neutral-100">{title}</p>
      {text && <p className="max-w-md text-sm text-neutral-600 dark:text-neutral-400">{text}</p>}
      {action}
    </div>
  );
}

/** Key figure (dashboard). */
export function Stat({ label, value, hint, icon }: { label: string; value: ReactNode; hint?: string; icon?: ReactNode }) {
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between gap-2 text-sm text-neutral-600 dark:text-neutral-400">
        <span>{label}</span>
        {icon && <span className="text-[var(--brand)] [&_svg]:size-5">{icon}</span>}
      </div>
      <p className="mt-2 text-3xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">{value}</p>
      {hint && <p className="mt-1 text-xs text-neutral-500">{hint}</p>}
    </Card>
  );
}

// ------------------------------------------------------------------ forms

const fieldClass =
  "w-full min-h-11 rounded-2xl border border-neutral-300 bg-white px-4 py-2.5 text-base text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-[var(--brand)] focus:ring-2 focus:ring-[var(--brand)]/25 disabled:opacity-60 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100";

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(function Input({ className, ...rest }, ref) {
  return <input ref={ref} className={cn(fieldClass, className)} {...rest} />;
});

export type AddressParts = { line: string; street: string; postcode: string; city: string; country: string };

/**
 * Address field with suggestions while typing (OpenStreetMap, free): <AddressInput value={v} onChange={setV}
 * onPick={(a) => …a.street, a.postcode, a.city, a.country} />. Free text stays possible.
 */
export function AddressInput({ value, onChange, onPick, className, placeholder, lang = "fr" }: { value: string; onChange: (v: string) => void; onPick?: (a: AddressParts) => void; className?: string; placeholder?: string; lang?: string }) {
  const [items, setItems] = useState<AddressParts[]>([]);
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState(false);
  useEffect(() => {
    const q = value.trim();
    if (!typed || q.length < 4) return setItems([]);
    const ctrl = new AbortController();
    const timer = setTimeout(() => {
      fetch("https://photon.komoot.io/api/?limit=5&lang=" + (["fr", "en", "de"].includes(lang) ? lang : "fr") + "&q=" + encodeURIComponent(q), { signal: ctrl.signal })
        .then((r) => r.json())
        .then((d: { features?: { properties: Record<string, string> }[] }) => {
          const seen = new Set<string>();
          const list = (d.features ?? [])
            .map(({ properties: p }) => {
              const street = [p.street ?? (p.type === "house" || p.type === "street" ? p.name : ""), p.housenumber].filter(Boolean).join(" ") || p.name || "";
              const city = p.city ?? p.town ?? p.village ?? p.locality ?? p.county ?? "";
              const line = [street, [p.postcode, city].filter(Boolean).join(" "), p.country].filter(Boolean).join(", ");
              return { line, street, postcode: p.postcode ?? "", city, country: p.country ?? "" };
            })
            .filter((a) => a.line && !seen.has(a.line) && seen.add(a.line));
          setItems(list);
          setOpen(list.length > 0);
        })
        .catch(() => undefined);
    }, 350);
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [value, typed, lang]);
  return (
    <div className="relative">
      <input
        className={cn(fieldClass, className)}
        value={value}
        placeholder={placeholder}
        // Our own suggestions: the browser's autofill list would cover them.
        autoComplete="off"
        name="usin-address-search"
        data-lpignore="true"
        data-1p-ignore="true"
        onChange={(e) => {
          setTyped(true);
          onChange(e.target.value);
        }}
        onFocus={() => items.length && setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
      />
      {open && (
        <ul role="listbox" className="absolute inset-x-0 top-full z-50 mt-1 overflow-hidden rounded-2xl border border-black/10 bg-[var(--brand-bg,#fff)] shadow-xl dark:border-white/10 dark:bg-neutral-900">
          {items.map((a) => (
            <li key={a.line}>
              <button
                type="button"
                className="block w-full px-4 py-2.5 text-left text-sm hover:bg-black/5 dark:hover:bg-white/10"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  onChange(onPick ? a.street || a.line : a.line);
                  onPick?.(a);
                  setTyped(false);
                  setOpen(false);
                }}
              >
                {a.line}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Text area that grows with its content. */
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(function Textarea({ className, ...rest }, ref) {
  return <textarea ref={ref} className={cn(fieldClass, "min-h-28 [field-sizing:content]", className)} {...rest} />;
});

// ------------------------------------------------------------------ long texts: titles, bullets, indents, bold

type Line = { kind: "blank" | "p" | "h1" | "h2" | "ul" | "ol"; depth: number; text: string; n?: number };
const depthOf = (space: string) => Math.min(4, Math.floor(space.replace(/\t/g, "  ").length / 2));
/** The lines of a text written with simple marks: « # » and « ## » titles, « * » bullets, « 1. » lists, spaces = indent. */
function linesOf(text: string): Line[] {
  const raw = String(text ?? "").replace(/\r/g, "").split("\n");
  const mark = raw.map((l) => {
    if (/^\s*[*•▪◦‣]\s+\S/.test(l)) return "b";
    if (/^\s*[-–—]\s+\S/.test(l)) return "d";
    if (/^\s*\d{1,2}[.)]\s+\S/.test(l)) return "n";
    return "";
  });
  // A single « - » or « 1. » may be ordinary writing: a list starts at two lines in a row.
  const near = (i: number, m: string) => mark[i - 1] === m || mark[i + 1] === m;
  return raw.map((l, i): Line => {
    if (!l.trim()) return { kind: "blank", depth: 0, text: "" };
    const h = l.match(/^(#{1,3})\s+(.+)$/);
    if (h) return { kind: h[1].length === 1 ? "h1" : "h2", depth: 0, text: h[2].trim() };
    const [, space, rest] = l.match(/^([ \t]*)(.*)$/)!;
    if (mark[i] === "b" || (mark[i] === "d" && near(i, "d"))) return { kind: "ul", depth: depthOf(space), text: rest.replace(/^\S+\s+/, "") };
    if (mark[i] === "n" && near(i, "n")) return { kind: "ol", depth: depthOf(space), text: rest.replace(/^\S+\s+/, ""), n: parseInt(rest, 10) };
    return { kind: "p", depth: depthOf(space), text: rest };
  });
}
/** Whether a text uses the marks (otherwise it is shown exactly as typed). */
export const isRich = (text?: string | null) => /\*\*[^*\n]+\*\*/.test(text ?? "") || linesOf(text ?? "").some((l) => l.kind === "h1" || l.kind === "h2" || l.kind === "ul" || l.kind === "ol" || (l.kind === "p" && l.depth > 0));
/** The words only, without the marks (Google, previews, short descriptions). */
export const plainText = (text?: string | null) => linesOf(text ?? "").map((l) => l.text.replace(/\*\*([^*\n]+)\*\*/g, "$1")).filter(Boolean).join(" ").replace(/\s+/g, " ").trim();
const bold = (text: string): ReactNode => text.split(/(\*\*[^*\n]+\*\*)/).map((x, i) => (/^\*\*.+\*\*$/.test(x) ? <strong key={i} className="font-semibold">{x.slice(2, -2)}</strong> : <Fragment key={i}>{x}</Fragment>));

/** A long text with its titles, bullets, numbered lists, indents and bold. Without any mark: the text itself, unchanged. */
export function RichText({ text }: { text?: string | null }) {
  const value = String(text ?? "");
  const out = useMemo(() => {
    if (!isRich(value)) return null;
    const lines = linesOf(value);
    const blocks: ReactNode[] = [];
    for (let i = 0; i < lines.length; ) {
      const l = lines[i];
      if (l.kind === "blank") { i++; continue; }
      if (l.kind === "h1" || l.kind === "h2") {
        const Tag = l.kind === "h1" ? "h2" : "h3";
        blocks.push(<Tag key={i} className={cn("font-semibold leading-snug", l.kind === "h1" ? "text-[1.45em]" : "text-[1.15em]", blocks.length > 0 && "!mt-[1.4em]")} style={l.kind === "h1" ? { fontFamily: "var(--font-title, inherit)" } : undefined}>{bold(l.text)}</Tag>);
        i++;
        continue;
      }
      if (l.kind === "ul" || l.kind === "ol") {
        const group: Line[] = [];
        while (i < lines.length && (lines[i].kind === "ul" || lines[i].kind === "ol")) group.push(lines[i++]);
        blocks.push(
          <ul key={"l" + i} className="list-none space-y-1.5 text-left [.text-center_&]:mx-auto [.text-center_&]:w-fit">
            {group.map((x, k) => (
              <li key={k} className="flex gap-2.5" style={x.depth ? { marginLeft: x.depth * 1.5 + "em" } : undefined}>
                {x.kind === "ol" ? <span className="shrink-0 font-semibold tabular-nums">{x.n}.</span> : <span aria-hidden="true" className={cn("mt-[0.62em] size-[0.38em] shrink-0 rounded-full", x.depth % 2 ? "border border-current" : "bg-current opacity-70")} />}
                <span className="min-w-0">{bold(x.text)}</span>
              </li>
            ))}
          </ul>,
        );
        continue;
      }
      const group: Line[] = [];
      while (i < lines.length && lines[i].kind === "p" && (!group.length || lines[i].depth === group[0].depth)) group.push(lines[i++]);
      blocks.push(<p key={"p" + i} className="whitespace-pre-line" style={group[0].depth ? { marginLeft: group[0].depth * 1.5 + "em" } : undefined}>{group.map((x, k) => <Fragment key={k}>{k ? "\n" : ""}{bold(x.text)}</Fragment>)}</p>);
    }
    return blocks;
  }, [value]);
  return out ? <div className="space-y-3 whitespace-normal">{out}</div> : <>{value}</>;
}

/** Titles guessed in a text pasted without its layout: a short line without a full stop, at the start or after a break. */
function guessTitles(text: string): string {
  const lines = text.replace(/\r/g, "").split("\n");
  const list = (l?: string) => /^\s*(?:[*•▪◦‣\-–—]|\d{1,2}[.)])\s+\S/.test(l ?? "");
  const next = (i: number) => lines.slice(i + 1).find((x) => x.trim());
  let title = -9;
  return lines
    .map((l, i) => {
      const t = l.trim();
      const before = (lines[i - 1] ?? "").trim();
      const starts = !before || (/[.!?…]$/.test(before) && !list(lines[i - 1]));
      const own = t && t.length <= 70 && !/^#/.test(t) && !list(l) && !/[.!?…,;:]$/.test(t) && !/https?:|@/.test(t);
      if (!own || !starts || title === i - 1 || !next(i)) return l;
      title = i;
      return (lines.slice(0, i).some((x) => x.trim()) ? "## " : "# ") + t;
    })
    .join("\n");
}
/** Text copied from Word, Google Docs, a website or a chat: its titles, lists, indents and bold become marks. */
function fromHtml(html: string): string | null {
  const doc = new DOMParser().parseFromString(html, "text/html");
  doc.querySelectorAll("style,script,meta,title").forEach((x) => x.remove());
  if (!doc.querySelector("li,h1,h2,h3,h4,h5,h6,b,strong")) return null;
  const inline = (n: Node): string => {
    if (n.nodeType === 3) return (n.textContent ?? "").replace(/\s+/g, " ");
    if (!(n instanceof HTMLElement)) return "";
    if (n.tagName === "BR") return "\n";
    if (/^(UL|OL)$/.test(n.tagName)) return "";
    const inner = [...n.childNodes].map(inline).join("");
    const strong = (/^(B|STRONG)$/.test(n.tagName) && n.style.fontWeight !== "normal" && n.style.fontWeight !== "400") || Number(n.style.fontWeight) >= 600;
    return strong && inner.trim() && !inner.includes("**") && !inner.includes("\n") ? inner.replace(/^(\s*)(.*?)(\s*)$/, "$1**$2**$3") : inner;
  };
  const out: string[] = [];
  const walk = (n: Node, depth: number) => {
    if (n.nodeType === 3) return void ((n.textContent ?? "").trim() && out.push(inline(n).trim(), ""));
    if (!(n instanceof HTMLElement)) return;
    if (/^H[1-6]$/.test(n.tagName)) return void out.push("", (n.tagName === "H1" ? "# " : "## ") + inline(n).replace(/\*\*/g, "").trim());
    if (/^(UL|OL)$/.test(n.tagName)) {
      let k = 0;
      for (const li of n.children) {
        if (/^(UL|OL)$/.test(li.tagName)) { walk(li, depth + 1); continue; }
        const t = inline(li).trim().replace(/\s*\n\s*/g, " ");
        if (t) out.push("  ".repeat(depth) + (n.tagName === "OL" ? `${++k}. ` : "* ") + t);
        li.querySelectorAll(":scope > ul, :scope > ol").forEach((x) => walk(x, depth + 1));
      }
      if (!depth) out.push("");
      return;
    }
    if ([...n.children].some((x) => /^(P|DIV|UL|OL|H[1-6]|SECTION|ARTICLE|TABLE|TBODY|TR|BLOCKQUOTE)$/.test(x.tagName) || x.querySelector("p,div,li,h1,h2,h3,h4"))) return void n.childNodes.forEach((x) => walk(x, depth));
    const t = inline(n).trim();
    if (t) out.push(t, ...(/^(P|DIV|BLOCKQUOTE)$/.test(n.tagName) ? [""] : []));
  };
  doc.body.childNodes.forEach((x) => walk(x, 0));
  const text = out.join("\n").replace(/\n{3,}/g, "\n\n").trim();
  return isRich(text) ? text : null;
}

/** The field of a long text: buttons for titles, bold, bullets and indents, layout kept when pasting, live preview. */
export function RichTextarea({ value, onChange, className, rows, maxLength, placeholder, label }: { value: string; onChange: (v: string) => void; className?: string; rows?: number; maxLength?: number; placeholder?: string; label?: string }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const [see, setSee] = useState(false);
  // Typed as if by hand, so Ctrl+Z still works; else set directly.
  const put = (from: number, to: number, text: string, sel?: [number, number]) => {
    const el = ref.current;
    if (!el) return;
    el.focus();
    el.setSelectionRange(from, to);
    let done = false;
    try {
      done = text ? document.execCommand("insertText", false, text) : document.execCommand("delete");
    } catch {
      done = false;
    }
    if (!done || el.value.slice(from, from + text.length) !== text) onChange(value.slice(0, from) + text + value.slice(to));
    if (sel) requestAnimationFrame(() => el.setSelectionRange(sel[0], sel[1]));
  };
  /** Applies f to each whole line of the selection. */
  const lines = (f: (l: string, i: number, all: string[]) => string) => {
    const el = ref.current;
    if (!el) return;
    const from = value.lastIndexOf("\n", el.selectionStart - 1) + 1;
    const stop = value.indexOf("\n", Math.max(from, el.selectionEnd - (el.selectionEnd > el.selectionStart && value[el.selectionEnd - 1] === "\n" ? 1 : 0)));
    const to = stop < 0 ? value.length : stop;
    const next = value.slice(from, to).split("\n").map(f).join("\n");
    put(from, to, next, [from, from + next.length]);
  };
  const bare = (l: string) => l.replace(/^#{1,3}\s+/, "").replace(/^(\s*)(?:[*•▪◦‣\-–—]|\d{1,2}[.)])\s+/, "$1");
  const title = (m: string) => lines((l) => (!l.trim() ? l : l.startsWith(m + " ") ? bare(l) : `${m} ${bare(l).trim()}`));
  const list = (num: boolean) => {
    let k = 0;
    lines((l, _i, all) => {
      if (!l.trim() && all.length > 1) return l;
      const on = (num ? /^\s*\d{1,2}[.)]\s+/ : /^\s*[*•]\s+/).test(l);
      const clean = bare(l);
      const pad = clean.match(/^\s*/)![0];
      return on ? clean : `${pad}${num ? `${++k}. ` : "* "}${clean.trim()}`;
    });
  };
  const strong = () => {
    const el = ref.current;
    if (!el) return;
    const [a, b] = [el.selectionStart, el.selectionEnd];
    const t = value.slice(a, b);
    if (!t.trim()) return put(a, b, "**texte**", [a + 2, a + 7]);
    if (/^\*\*[\s\S]+\*\*$/.test(t)) return put(a, b, t.slice(2, -2), [a, b - 4]);
    const next = t.split("\n").map((l) => (l.trim() ? l.replace(/^(\s*(?:[*•]\s+|\d{1,2}[.)]\s+|#{1,3}\s+)?)(.*?)(\s*)$/, "$1**$2**$3") : l)).join("\n");
    put(a, b, next, [a, a + next.length]);
  };
  const tool = (text: ReactNode, name: string, run: () => void, on?: boolean) => (
    <button key={name} type="button" title={name} aria-label={name} aria-pressed={on} onMouseDown={(e) => e.preventDefault()} onClick={run} className={cn("min-h-9 min-w-9 rounded-xl px-2.5 text-sm transition hover:bg-black/5 dark:hover:bg-white/10", on && "bg-[var(--brand)]/10 text-[var(--brand)]")}>{text}</button>
  );
  return (
    <div className="overflow-hidden rounded-2xl border border-neutral-300 bg-white focus-within:border-[var(--brand)] focus-within:ring-2 focus-within:ring-[var(--brand)]/30 dark:border-neutral-700 dark:bg-neutral-900" data-usin-rich="">
      <div role="toolbar" aria-label="Mise en forme" className="flex flex-wrap items-center gap-0.5 border-b border-black/5 bg-black/[0.02] px-1.5 py-1 text-neutral-700 dark:border-white/10 dark:bg-white/[0.03] dark:text-neutral-200">
        {!see && [
          tool(<span className="text-base font-bold">Titre</span>, "Grand titre", () => title("#")),
          tool(<span className="font-semibold">Sous-titre</span>, "Sous-titre", () => title("##")),
          tool(<b>G</b>, "Gras", strong),
          tool("• Puces", "Liste à puces", () => list(false)),
          tool("1. Liste", "Liste numérotée", () => list(true)),
          tool("⇤", "Moins de retrait", () => lines((l) => l.replace(/^(?: {1,2}|\t)/, ""))),
          tool("⇥", "Plus de retrait", () => lines((l) => (l.trim() ? "  " + l : l))),
          tool("Mettre en forme", "Mettre en forme : trouver les titres", () => put(0, value.length, guessTitles(value))),
        ]}
        <span className="ml-auto">{tool(see ? "Modifier" : "Aperçu", see ? "Revenir au texte" : "Voir le résultat", () => setSee(!see), see)}</span>
      </div>
      {see ? (
        <div className="min-h-28 whitespace-pre-line p-4 text-base text-neutral-900 dark:text-neutral-100">{value ? <RichText text={value} /> : <span className="opacity-50">—</span>}</div>
      ) : (
        <textarea
          ref={ref}
          value={value}
          rows={rows ?? 8}
          maxLength={maxLength}
          placeholder={placeholder}
          aria-label={label}
          className={cn("block max-h-[60vh] min-h-32 w-full resize-y border-0 bg-transparent px-4 py-3 text-base text-neutral-900 outline-none [field-sizing:content] dark:text-neutral-100", className)}
          onChange={(e) => onChange(e.target.value)}
          onPaste={(e) => {
            const html = e.clipboardData.getData("text/html");
            const text = html ? fromHtml(html) : null;
            if (!text) return;
            e.preventDefault();
            put(e.currentTarget.selectionStart, e.currentTarget.selectionEnd, text);
          }}
          onKeyDown={(e) => {
            // Enter inside a list: the next item; on an empty item: the list ends.
            if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
            const at = e.currentTarget.selectionStart;
            if (at !== e.currentTarget.selectionEnd) return;
            const from = value.lastIndexOf("\n", at - 1) + 1;
            const m = value.slice(from, at).match(/^(\s*)([*•]|(\d{1,2})([.)]))\s+(.*)$/) ?? value.slice(from, at).match(/^(\s*)([*•]|(\d{1,2})([.)]))\s*()$/);
            if (!m) return;
            e.preventDefault();
            if (!m[5].trim()) return put(from, at, "");
            put(at, at, `\n${m[1]}${m[3] ? Number(m[3]) + 1 + m[4] : m[2]} `);
          }}
        />
      )}
    </div>
  );
}

/**
 * The column beside a long page (prices, summary, buttons): it follows the scroll. Taller than the screen, it first
 * scrolls with the page, then stays with its last lines (its buttons) in view. Under 1024 px: a normal block.
 */
export function StickyColumn({ className, children }: { className?: string; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => (el.style.top = Math.min(96, window.innerHeight - el.offsetHeight - 24) + "px");
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    window.addEventListener("resize", fit);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", fit);
    };
  }, []);
  return <aside ref={ref} data-column="" className={cn("min-w-0 scroll-mt-24 space-y-4 self-start lg:sticky", className)}>{children}</aside>;
}
/** On a phone the column comes after a long text: this button, near the title, goes straight to it. */
export function ToColumn({ children }: { children: ReactNode }) {
  return <Button variant="outline" className="lg:hidden" onClick={() => document.querySelector("aside[data-column]")?.scrollIntoView({ behavior: "smooth", block: "start" })}>{children} <span aria-hidden="true">↓</span></Button>;
}

/** The small arrow that tells a list can be opened (same grey in light and dark). */
const ARROW = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#8a8a8a" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>')}")`;
export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(function Select({ className, children, style, ...rest }, ref) {
  return (
    <select ref={ref} className={cn(fieldClass, "appearance-none bg-[length:1rem] bg-[right_1rem_center] bg-no-repeat pr-10", className)} style={{ backgroundImage: ARROW, ...style }} {...rest}>
      {children}
    </select>
  );
});

/** A form field: label, control, hint and error message. */
export function Field({ label, hint, error, children, className }: { label: string; hint?: string; error?: string | null; children: ReactNode; className?: string }) {
  return (
    // Side by side in a grid, the controls stay aligned even when a label wraps (the label sits at the bottom of its space).
    <label className={cn("flex h-full flex-col gap-1.5", className)}>
      <span className="flex flex-1 items-end text-sm font-medium text-neutral-800 dark:text-neutral-200">{label}</span>
      {children}
      {error ? <span className="block text-sm text-red-600">{error}</span> : hint ? <span className="block text-xs text-neutral-500">{hint}</span> : null}
    </label>
  );
}

/** On / off switch. */
export function Switch({ checked, onChange, label, disabled }: { checked: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="flex min-h-11 w-full items-center justify-between gap-3 text-left text-sm font-medium text-neutral-900 disabled:opacity-60 dark:text-neutral-100"
    >
      <span>{label}</span>
      <span className={cn("relative h-6 w-11 shrink-0 rounded-full transition", checked ? "bg-[var(--brand)]" : "bg-black/20 dark:bg-white/20")}>
        <span className={cn("absolute top-0.5 size-5 rounded-full bg-white shadow transition-all", checked ? "left-[22px]" : "left-0.5")} />
      </span>
    </button>
  );
}

/** Segmented control (tabs inside a page). */
export function Tabs<T extends string>({ value, onChange, items, className }: { value: T; onChange: (v: T) => void; items: { value: T; label: ReactNode }[]; className?: string }) {
  return (
    <div role="tablist" className={cn("flex gap-1 overflow-x-auto rounded-full bg-black/5 p-1 [scrollbar-width:none] dark:bg-white/10", className)}>
      {items.map((it) => (
        <button
          key={it.value}
          role="tab"
          type="button"
          aria-selected={value === it.value}
          onClick={() => onChange(it.value)}
          className={cn(
            "min-h-10 shrink-0 rounded-full px-4 text-sm font-medium transition",
            value === it.value ? "bg-white text-[var(--brand)] shadow-sm dark:bg-neutral-800 dark:text-neutral-100" : "text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100",
          )}
        >
          {it.label}
        </button>
      ))}
    </div>
  );
}

// ------------------------------------------------------------------ windows and messages

/** A window: bottom sheet on phones, centered dialog on computers (footer: action buttons). */
export function Dialog({ open, onClose, title, children, footer, wide }: { open: boolean; onClose: () => void; title?: string; children: ReactNode; footer?: ReactNode; /** Computer: a wider window (long forms). */ wide?: boolean }) {
  return (
    <Sheet open={open} onClose={onClose} title={title} wide={wide}>
      <div className="space-y-4 pb-2">
        {children}
        {footer && <div className="flex flex-wrap justify-end gap-2 pt-2">{footer}</div>}
      </div>
    </Sheet>
  );
}

/**
 * Fields of a form in a window or a page: one column on a phone, two on a computer (short fields side by side).
 * Give long fields (texts, images, lists, choices) className="md:col-span-2" to take the full width.
 */
export function FormGrid({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("grid grid-cols-1 gap-4 md:grid-cols-2 [&>*]:min-w-0", className)}>{children}</div>;
}

/** Asks before a destructive action: const ok = await confirmAction("Supprimer cet article ?"). */
let confirmImpl: ((text: string, danger: boolean) => Promise<boolean>) | null = null;
export function confirmAction(text: string, danger = true): Promise<boolean> {
  return confirmImpl ? confirmImpl(text, danger) : Promise.resolve(window.confirm(text));
}

type ToastAction = { label: string; run: () => void };
type Toast = { id: number; text: string; tone: "success" | "error"; action?: ToastAction };
let pushToast: ((t: Omit<Toast, "id">) => void) | null = null;
/** Short confirmation at the bottom of the screen: toast("Enregistré ✓") or toast("…", "error"); with a button: toast("…", "success", { label: "Annuler", run }). */
export function toast(text: string, tone: Toast["tone"] = "success", action?: ToastAction) {
  pushToast?.({ text, tone, action });
}

const unsaved = new Set<object>();
/** Something typed and not saved yet: useUnsaved(changed). Closing the tab, or leaving through the manager's menu, asks first. */
export function useUnsaved(on: boolean) {
  useEffect(() => {
    if (!on) return;
    const me = {};
    unsaved.add(me);
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => {
      unsaved.delete(me);
      window.removeEventListener("beforeunload", warn);
    };
  }, [on]);
}
/** true when nothing would be lost, or when the person accepts to lose it. */
export async function canLeave(): Promise<boolean> {
  if (!unsaved.size) return true;
  const lang = document.documentElement.lang.slice(0, 2);
  return confirmAction(lang === "en" ? "Your changes are not saved. Leave without saving?" : lang === "nl" ? "Uw wijzigingen zijn niet opgeslagen. Verlaten zonder opslaan?" : "Vos changements ne sont pas enregistrés. Quitter sans enregistrer ?");
}

/** Place once in the app (in /App.tsx): shows the toasts and the confirmations. */
// ------------------------------------------------------------------ counters (menu badges + icon of the installed app)

const badges = new Map<string, number>();
const BADGES = "usin:badges";
type BadgeNavigator = Navigator & { setAppBadge?: (n?: number) => Promise<void>; clearAppBadge?: () => Promise<void> };

/**
 * A counter of things waiting (unread emails, new messages…): useBadge(key) shows it in a menu, and the icon of the
 * installed app (phone, computer) shows the largest one, so the same email is never counted twice.
 * setBadge("mail", 3); const n = useBadge("mail");
 */
export function setBadge(key: string, n: number) {
  const v = Math.max(0, Math.floor(Number(n) || 0));
  if ((badges.get(key) ?? -1) === v) return;
  badges.set(key, v);
  const top = Math.max(0, ...badges.values());
  const nav = navigator as BadgeNavigator;
  try {
    void (top ? nav.setAppBadge?.(top) : nav.clearAppBadge?.())?.catch(() => undefined);
  } catch {
    /* not supported */
  }
  window.dispatchEvent(new CustomEvent(BADGES));
}

export function useBadge(key: string) {
  const [n, setN] = useState(() => badges.get(key) ?? 0);
  useEffect(() => {
    const on = () => setN(badges.get(key) ?? 0);
    on();
    window.addEventListener(BADGES, on);
    return () => window.removeEventListener(BADGES, on);
  }, [key]);
  return n;
}

export function UiRoot() {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [ask, setAsk] = useState<{ text: string; danger: boolean; resolve: (v: boolean) => void } | null>(null);
  useEffect(() => {
    pushToast = (t) => {
      const id = Date.now() + Math.random();
      setToasts((list) => [...list.filter((x) => x.text !== t.text), { ...t, id }]);
      setTimeout(() => setToasts((list) => list.filter((x) => x.id !== id)), t.action ? 5500 : 3200);
    };
    confirmImpl = (text, danger) => new Promise((resolve) => setAsk({ text, danger, resolve }));
    return () => {
      pushToast = null;
      confirmImpl = null;
    };
  }, []);
  const close = (v: boolean) => {
    ask?.resolve(v);
    setAsk(null);
  };
  const lang = (typeof document !== "undefined" ? document.documentElement.lang : "fr").slice(0, 2);
  const L = lang === "en" ? ["Cancel", "Confirm"] : lang === "nl" ? ["Annuleren", "Bevestigen"] : lang === "de" ? ["Abbrechen", "Bestätigen"] : lang === "es" ? ["Cancelar", "Confirmar"] : ["Annuler", "Confirmer"];
  return (
    <>
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+6rem)] z-[110] flex flex-col items-center gap-2 px-4 md:bottom-6">
        {toasts.map((t) => (
          <div key={t.id} className={cn("pointer-events-auto rounded-full px-5 py-3 text-sm font-medium text-white shadow-lg", t.tone === "error" ? "bg-red-600" : "bg-neutral-900 dark:bg-neutral-100 dark:text-neutral-900")}>
            {t.text}
            {t.action && (
              <button type="button" className="ml-4 min-h-8 font-semibold underline underline-offset-4" onClick={() => { setToasts((list) => list.filter((x) => x.id !== t.id)); t.action!.run(); }}>
                {t.action.label}
              </button>
            )}
          </div>
        ))}
      </div>
      <Dialog
        open={Boolean(ask)}
        onClose={() => close(false)}
        footer={
          <>
            <Button variant="ghost" onClick={() => close(false)}>
              {L[0]}
            </Button>
            <Button variant={ask?.danger ? "danger" : "primary"} onClick={() => close(true)}>
              {L[1]}
            </Button>
          </>
        }
      >
        <p className="text-base text-neutral-900 dark:text-neutral-100">{ask?.text}</p>
      </Dialog>
    </>
  );
}
