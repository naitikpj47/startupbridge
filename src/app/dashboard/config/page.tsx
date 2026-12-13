import { requireOfficer } from "@/lib/server/auth";
import { pppWeightsFrom } from "@/lib/scoring/ppp";
import { PageTitle } from "../bits";
import { ConfigForm } from "./config-form";

export const dynamic = "force-dynamic";

export default async function ConfigPage() {
  const { sb } = await requireOfficer();
  const { data: config, error } = await sb
    .from("scoring_config")
    .select("*")
    .single();
  if (error || !config) throw new Error(error?.message ?? "config missing");

  return (
    <div>
      <PageTitle title="Scoring config" sub="Every weight and threshold, in one place." />
      <ConfigForm
        config={{
          similarity_threshold: Number(config.similarity_threshold),
          adjacent_candidate_limit: Number(config.adjacent_candidate_limit),
          weight_similarity: Number(config.weight_similarity),
          weight_readiness: Number(config.weight_readiness),
          weight_context: Number(config.weight_context),
          weight_strategic: Number(config.weight_strategic),
          country_weights: (config.country_weights ?? {}) as Record<string, number>,
          ppp: pppWeightsFrom(config.ppp_weights),
        }}
      />
    </div>
  );
}
