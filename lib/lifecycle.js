// ── LIFECYCLE FACADE ─────────────────────────────────────────────────────────
// The pure stage logic (STAGES, capabilities, requirements) is mode-independent
// and re-exported from the stub unchanged. Only getStage() differs: on the real
// backend it reads the current user's admin-owned customer_lifecycle.stage; the
// account only ever reads it (staff set it from the back-office).
import { SUPABASE_ENABLED } from "@/lib/supabase/env";
import { getStage as stubGetStage } from "@/lib/data/lifecycle";

export {
  STAGES,
  stageIndex,
  stageMeta,
  atLeast,
  capabilities,
  STAGE_REQUIREMENTS,
  REQUIREMENT_LABEL,
  checkRequirements,
  setStage,
} from "@/lib/data/lifecycle";

async function sb() {
  const { createClient } = await import("@/lib/supabase/client");
  return createClient();
}

export async function getStage() {
  if (!SUPABASE_ENABLED) return stubGetStage();
  const supabase = await sb();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return stubGetStage();
  const { data } = await supabase
    .from("customer_lifecycle")
    .select("stage")
    .eq("profile_id", user.id)
    .maybeSingle();
  return data?.stage || "preparing";
}
