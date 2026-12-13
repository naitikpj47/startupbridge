"use client";

import { useActionState } from "react";
import { saveConfig, type ConfigResult } from "../actions";
import type { PppWeights } from "@/lib/scoring/ppp";

const inputCls =
  "mt-1.5 w-full border border-line bg-surface px-3 py-2 font-mono text-sm tabular-nums focus:border-forest focus:outline-none";

function Num({
  name,
  label,
  value,
  step = 0.01,
}: {
  name: string;
  label: string;
  value: number | string;
  step?: number;
}) {
  return (
    <label className="block">
      <span className="block text-xs font-medium uppercase tracking-wider text-ink-secondary">
        {label}
      </span>
      <input name={name} type="number" step={step} defaultValue={value} className={inputCls} />
    </label>
  );
}

export interface ConfigValues {
  similarity_threshold: number;
  adjacent_candidate_limit: number;
  weight_similarity: number;
  weight_readiness: number;
  weight_context: number;
  weight_strategic: number;
  country_weights: Record<string, number>;
  ppp: PppWeights;
}

const PPP_FIELDS: [keyof PppWeights, string][] = [
  ["gov_experience", "Public-sector experience"],
  ["pilot_evidence", "Pilot with us"],
  ["field_deployment", "Deployment record"],
  ["financial_depth", "Financial depth"],
  ["delivery_capacity", "Delivery capacity"],
  ["institutional_backing", "Institutional backing"],
  ["jurisdictions", "Jurisdictions"],
  ["infrastructure_fit", "Infrastructure fit"],
];

export function ConfigForm({ config }: { config: ConfigValues }) {
  const [state, action, pending] = useActionState<ConfigResult, FormData>(saveConfig, {});
  // After a rejected save, show what the officer typed — not the stored
  // values React's post-submit form reset would otherwise restore.
  const v = (name: string, stored: number | string) => state.values?.[name] ?? stored;

  return (
    <form key={state.version ?? 0} action={action} className="mt-8 max-w-2xl space-y-8">
      <section className="border border-line bg-surface p-5">
        <h2 className="text-sm font-semibold text-ink">Similarity</h2>
        <div className="mt-4 grid grid-cols-2 gap-4">
          <Num name="similarity_threshold" label="Threshold" value={v("similarity_threshold", config.similarity_threshold)} />
          <Num
            name="adjacent_candidate_limit"
            label="Near misses shown"
            value={v("adjacent_candidate_limit", config.adjacent_candidate_limit)}
            step={1}
          />
        </div>
        <p className="mt-3 text-xs text-ink-faint">
          Default 0.50. Good matches usually score 0.58 to 0.62.
        </p>
      </section>

      <section className="border border-line bg-surface p-5">
        <h2 className="text-sm font-semibold text-ink">Final score weights</h2>
        <p className="mt-1 text-xs text-ink-faint">Must sum to 1.00.</p>
        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <Num name="weight_similarity" label="Similarity" value={v("weight_similarity", config.weight_similarity)} />
          <Num name="weight_readiness" label="Readiness" value={v("weight_readiness", config.weight_readiness)} />
          <Num name="weight_context" label="Context" value={v("weight_context", config.weight_context)} />
          <Num name="weight_strategic" label="Partnership" value={v("weight_strategic", config.weight_strategic)} />
        </div>
      </section>

      <section className="border border-line bg-surface p-5">
        <h2 className="text-sm font-semibold text-ink">Partnership priority</h2>
        <p className="mt-1 text-xs text-ink-faint">Weight by HQ country, 0–100.</p>
        <textarea
          name="country_weights"
          defaultValue={v("country_weights", JSON.stringify(config.country_weights, null, 2))}
          className={`${inputCls} min-h-32`}
        />
      </section>

      <section className="border border-line bg-surface p-5">
        <h2 className="text-sm font-semibold text-ink">PPP readiness</h2>
        <p className="mt-1 text-xs text-ink-faint">
          Weights are relative. Missing data is left out, not scored as zero.
        </p>
        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {PPP_FIELDS.map(([key, label]) => (
            <Num key={key} name={`ppp_${key}`} label={label} value={v(`ppp_${key}`, config.ppp[key])} step={1} />
          ))}
        </div>
        <div className="mt-4 grid grid-cols-3 gap-4 border-t border-line pt-4">
          <Num name="ppp_ready_at" label="Ready at" value={v("ppp_ready_at", config.ppp.ready_at)} step={1} />
          <Num
            name="ppp_approaching_at"
            label="Approaching at"
            value={v("ppp_approaching_at", config.ppp.approaching_at)}
            step={1}
          />
          <Num
            name="ppp_min_signals_for_ready"
            label="Min. signals"
            value={v("ppp_min_signals_for_ready", config.ppp.min_signals_for_ready)}
            step={1}
          />
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-4">
        <button
          disabled={pending}
          className="bg-forest px-5 py-2 text-sm font-medium text-white transition-colors duration-200 hover:bg-forest-deep disabled:opacity-50"
        >
          {pending ? "Saving…" : "Save config"}
        </button>
        {state.saved && !pending && (
          <span className="text-sm text-forest-deep">Saved. Re-run matching to apply.</span>
        )}
      </div>
      {state.error && (
        <p className="border-l-2 border-err bg-err-tint px-3 py-2 text-sm text-err">
          {state.error}
        </p>
      )}
    </form>
  );
}
