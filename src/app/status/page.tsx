import { requireOfficer } from "@/lib/server/auth";

export const dynamic = "force-dynamic";

type CheckState = "ready" | "waiting" | "attention";

type Check = {
  label: string;
  detail: string;
  state: CheckState;
};

async function supabaseCheck(): Promise<Check> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    return {
      label: "Supabase connection",
      detail: "Awaiting project keys in .env.local",
      state: "waiting",
    };
  }

  try {
    const res = await fetch(`${url}/auth/v1/health`, {
      headers: { apikey: key },
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    if (res.ok) {
      return {
        label: "Supabase connection",
        detail: "Connected",
        state: "ready",
      };
    }
    return {
      label: "Supabase connection",
      detail: `Keys present, but the project responded with status ${res.status}`,
      state: "attention",
    };
  } catch {
    return {
      label: "Supabase connection",
      detail: "Keys present, but the project could not be reached",
      state: "attention",
    };
  }
}

async function headCount(
  url: string,
  key: string,
  table: string,
  filter?: string
): Promise<number | null> {
  try {
    const res = await fetch(`${url}/rest/v1/${table}?select=*${filter ? `&${filter}` : ""}`, {
      method: "HEAD",
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        Prefer: "count=exact",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return null;
    const total = res.headers.get("content-range")?.split("/")[1];
    return total && total !== "*" ? Number(total) : null;
  } catch {
    return null;
  }
}

async function databaseChecks(): Promise<Check[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    const detail = "Awaiting Supabase keys in .env.local";
    return [
      { label: "Database", detail, state: "waiting" },
      { label: "Data", detail, state: "waiting" },
    ];
  }

  const [config, startups, problems, regions, scored, vectors, briefs, matches, strong, queued, failed] =
    await Promise.all([
      headCount(url, key, "scoring_config"),
      headCount(url, key, "startups"),
      headCount(url, key, "problems"),
      headCount(url, key, "country_regions"),
      headCount(url, key, "startup_profiles", "base_readiness=not.is.null"),
      headCount(url, key, "startup_profiles", "embedding=not.is.null"),
      headCount(url, key, "problems", "enriched_brief=not.is.null"),
      headCount(url, key, "matches"),
      headCount(url, key, "matches", "similarity=gte.0.5"),
      headCount(url, key, "jobs", "status=eq.queued"),
      headCount(url, key, "jobs", "status=eq.failed"),
    ]);

  const schema: Check =
    config === null
      ? {
          label: "Database",
          detail: "Migrations not applied",
          state: "waiting",
        }
      : {
          label: "Database",
          detail: "Schema and scoring config loaded",
          state: "ready",
        };

  const seed: Check =
    startups === null || problems === null
      ? {
          label: "Data",
          detail: "No data yet",
          state: "waiting",
        }
      : {
          label: "Data",
          detail: `${startups} startups · ${problems} problems · ${regions ?? 0} countries mapped`,
          state: startups > 0 && problems > 0 ? "ready" : "attention",
        };

  const pipeline: Check =
    vectors === null || vectors === 0
      ? {
          label: "AI pipeline",
          detail: "Embeddings and briefs not generated yet",
          state: "waiting",
        }
      : {
          label: "AI pipeline",
          detail: `${vectors} startups embedded · ${scored} scored · ${briefs} of ${problems} problems briefed`,
          // Un-analysed hunt findings are expected; a problem with no
          // brief is not — it cannot be matched.
          state: briefs === problems ? "ready" : "attention",
        };

  const matching: Check =
    matches === null || matches === 0
      ? {
          label: "Matching engine",
          detail: "No match runs yet",
          state: "waiting",
        }
      : {
          label: "Matching engine",
          detail: `${matches} scored pairs · ${strong ?? 0} above threshold`,
          state: "ready",
        };

  const queue: Check =
    queued === null
      ? { label: "Job queue", detail: "Unavailable", state: "attention" }
      : {
          label: "Job queue",
          detail: `${queued} waiting · ${failed ?? 0} failed (all time)`,
          state: queued > 25 ? "attention" : "ready",
        };

  return [schema, seed, pipeline, matching, queue];
}

const chipStyles: Record<CheckState, string> = {
  ready: "bg-forest-tint text-forest-deep",
  waiting: "bg-well text-ink-secondary",
  attention: "bg-warn-tint text-warn",
};

const chipLabels: Record<CheckState, string> = {
  ready: "Ready",
  waiting: "Waiting",
  attention: "Check",
};

export default async function Home() {
  // Build/pipeline internals: team only.
  await requireOfficer();

  const checks: Check[] = [
    {
      label: "Configuration",
      detail: process.env.ANTHROPIC_MODEL ? "Environment loaded" : "Values missing",
      state: process.env.ANTHROPIC_MODEL ? "ready" : "waiting",
    },
    await supabaseCheck(),
    ...(await databaseChecks()),
  ];

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-line">
        <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between px-6">
          <span className="text-sm font-semibold tracking-tight">
            StartupBridge
          </span>

        </div>
      </header>

      <main className="flex-1">
        <div className="mx-auto w-full max-w-6xl px-6 py-16">
          <div className="max-w-2xl animate-rise">
            <h1 className="font-display text-4xl leading-tight tracking-tight text-ink sm:text-5xl">
              System status
            </h1>
            <p className="mt-3 text-base text-ink-secondary">
              Anything not Ready needs attention.
            </p>
          </div>

          <div className="mt-16 max-w-2xl border-t border-line">
            {checks.map((check) => (
              <div
                key={check.label}
                className="flex items-baseline justify-between gap-6 border-b border-line py-4"
              >
                <div>
                  <p className="text-sm font-medium text-ink">{check.label}</p>
                  <p className="mt-1 text-sm text-ink-secondary">
                    {check.detail}
                  </p>
                </div>
                <span
                  className={`shrink-0 rounded px-2 py-0.5 text-xs font-medium uppercase tracking-wider ${chipStyles[check.state]}`}
                >
                  {chipLabels[check.state]}
                </span>
              </div>
            ))}
          </div>
        </div>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex h-14 w-full max-w-6xl items-center px-6">
          <p className="text-xs text-ink-faint">
            Live counts from the database.
          </p>
        </div>
      </footer>
    </div>
  );
}
