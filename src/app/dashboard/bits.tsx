import type { ReviewFlag } from "@/lib/provenance";
import { CountUp } from "./count-up";
import { plainText } from "@/lib/ai/style";

/** Quiet chip beside every score: "LOW (2 of 6 signals)" — never blended
 * into the score itself. */
export function ConfidenceChip({
  level,
  verified,
  quietWhenHigh = false,
}: {
  level: string | null;
  verified?: number | null;
  /** In lists, high confidence is the unremarkable case — say nothing. */
  quietWhenHigh?: boolean;
}) {
  if (!level || (quietWhenHigh && level === "high")) return null;
  const styles: Record<string, string> = {
    high: "bg-forest-tint text-forest-deep",
    medium: "bg-well text-ink-secondary",
    low: "bg-warn-tint text-warn",
  };
  return (
    <span className={`rounded px-1.5 py-0.5 text-[11px] font-medium uppercase tracking-wide ${styles[level] ?? ""}`}>
      {level} confidence
      {verified !== undefined && verified !== null ? ` (${verified} of 6)` : ""}
    </span>
  );
}

/**
 * PPP readiness, beside the name. Only "ready" gets the forest
 * treatment — the point of the chip is to make a genuinely
 * partnership-grade company findable at a glance, not to decorate every
 * card. "Not assessable" renders nothing at all: an absent chip is the
 * honest signal for a company nobody has looked at, and a grey badge
 * saying so on 94 of 106 cards would be noise.
 */
export function PppChip({
  band,
  score,
}: {
  band: string;
  score: number | null;
}) {
  if (band === "unassessed") return null;
  const styles: Record<string, string> = {
    ready: "bg-forest text-white",
    approaching: "bg-forest-tint text-forest-deep",
    pilot_first: "bg-well text-ink-secondary",
  };
  const label: Record<string, string> = {
    ready: "PPP ready",
    approaching: "PPP close",
    pilot_first: "PPP not yet",
  };
  return (
    <span
      className={`rounded px-1.5 py-0.5 text-[11px] font-medium uppercase tracking-wide ${styles[band] ?? "bg-well text-ink-secondary"}`}
      title={score === null ? "PPP readiness" : `PPP readiness ${score}/100`}
    >
      {label[band] ?? band}
      {score !== null && <span className="ml-1 font-mono tabular-nums opacity-80">{score}</span>}
    </span>
  );
}

export function StatusChip({ status }: { status: string }) {
  const styles: Record<string, string> = {
    submitted: "bg-well text-ink-secondary",
    under_review: "bg-warn-tint text-warn",
    approved: "bg-forest-tint text-forest-deep",
    rejected: "bg-err-tint text-err",
    draft: "bg-well text-ink-secondary",
    open: "bg-forest-tint text-forest-deep",
    matching: "bg-forest-tint text-forest-deep",
    closed: "bg-well text-ink-faint",
    suggested: "bg-well text-ink-secondary",
    shortlisted: "bg-forest-tint text-forest-deep",
    introduced: "bg-forest-tint text-forest-deep",
    engaged: "bg-forest-tint text-forest-deep",
    dropped: "bg-well text-ink-faint",
    queued: "bg-well text-ink-secondary",
    running: "bg-warn-tint text-warn",
    succeeded: "bg-forest-tint text-forest-deep",
    failed: "bg-err-tint text-err",
  };
  return (
    <span className={`rounded px-1.5 py-0.5 text-[11px] font-medium uppercase tracking-wide ${styles[status] ?? "bg-well text-ink-secondary"}`}>
      {status.replace(/_/g, " ")}
    </span>
  );
}

const FIELD_NAMES: Record<string, string> = {
  poc_status: "PoC status",
  infra_intensity: "Infrastructure",
  gov_experience: "Government experience",
  funding_raised_usd: "Funding",
  team_size: "Team size",
  hq_country: "HQ country",
};
const RANK_NAMES: Record<string, string> = {
  ai_inferred: "AI-inferred",
  scraped: "scraped",
  founder_provided: "founder-provided",
  premium_db: "database",
  reviewer_confirmed: "reviewer-confirmed",
};

/**
 * Display form of a stored flag. The stored text is the dedupe key in
 * append_review_flags, so it is never rewritten at the source — that
 * would duplicate every existing flag. It is only made readable here.
 */
export function flagText(detail: string): string {
  let t = detail.replace(/\s+—\s+verify before any introduction\.?$/, "");
  for (const [k, v] of Object.entries(FIELD_NAMES)) t = t.replaceAll(k, v);
  for (const [k, v] of Object.entries(RANK_NAMES)) t = t.replaceAll(`comes from ${k}`, `is ${v}`);
  t = t.replace(/\("([a-z_]+)"\)/g, (_, v: string) => `(${v.replace(/_/g, " ")})`);
  t = t.replace(/ comes from an unrecorded source$/, " has no recorded source");
  return t.charAt(0).toUpperCase() + t.slice(1);
}

export function FlagList({ flags }: { flags: ReviewFlag[] | null }) {
  if (!flags?.length) return null;
  return (
    <ul className="mt-1.5 space-y-1">
      {flags.map((flag, i) => (
        <li key={i} className="flex items-start gap-1.5 text-xs text-warn">
          <span className="mt-0.5 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-warn" />
          {flagText(flag.detail)}
        </li>
      ))}
    </ul>
  );
}

export function BigScore({ value }: { value: number | null }) {
  return (
    <CountUp
      value={value}
      className="font-mono text-2xl tabular-nums tracking-tight text-ink"
    />
  );
}

/** Inline **bold** and *italic* only. Never sets HTML. */
function inline(text: string): React.ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|\*[^*\s][^*]*\*)/g).map((part, i) =>
    part.startsWith("**") && part.endsWith("**") ? (
      <strong key={i} className="font-semibold text-ink">
        {part.slice(2, -2)}
      </strong>
    ) : part.length > 2 && part.startsWith("*") && part.endsWith("*") ? (
      <em key={i}>{part.slice(1, -1)}</em>
    ) : (
      part
    )
  );
}

/**
 * Renders the small Markdown subset briefing notes use — headings,
 * bullets, paragraphs, bold — as real elements. Never sets HTML.
 */
export function Prose({ text }: { text: string }) {
  const blocks: React.ReactNode[] = [];
  let bullets: string[] = [];
  const flush = () => {
    if (!bullets.length) return;
    blocks.push(
      <ul key={`ul-${blocks.length}`} className="ml-4 list-disc space-y-1">
        {bullets.map((b, i) => (
          <li key={i}>{inline(b)}</li>
        ))}
      </ul>
    );
    bullets = [];
  };
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (!line) {
      flush();
      continue;
    }
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(line)) {
      flush();
      continue;
    }
    const heading =
      line.match(/^#{1,4}\s+(.*)$/) ?? line.match(/^\*\*([^*]+)\*\*:?$/);
    const bullet = line.match(/^[-*]\s+(.*)$/);
    if (bullet) {
      bullets.push(plainText(bullet[1]));
      continue;
    }
    flush();
    blocks.push(
      heading ? (
        <p
          key={blocks.length}
          className="pt-2 text-[11px] font-semibold uppercase tracking-wider text-ink-secondary first:pt-0"
        >
          {heading[1].replace(/\s+[—–]\s+/g, ": ")}
        </p>
      ) : (
        <p key={blocks.length}>{inline(plainText(line))}</p>
      )
    );
  }
  flush();
  return <div className="space-y-2">{blocks}</div>;
}

export function PageTitle({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="animate-rise">
      <h1 className="font-display text-3xl tracking-tight text-ink">{title}</h1>
      {sub && <p className="mt-1.5 text-sm text-ink-secondary">{sub}</p>}
    </div>
  );
}

export function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div className="border border-line bg-surface px-8 py-12 text-center">
      <p className="font-display text-xl text-ink">{title}</p>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-secondary">
        {body}
      </p>
    </div>
  );
}
