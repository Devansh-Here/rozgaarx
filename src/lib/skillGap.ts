import { supabase } from "./supabase"; // agar export ka naam alag hai to yahan badlo

export type Status = "demonstrated" | "developing" | "missing" | "not_assessed";

export interface Req {
  role: string; skill: string; skill_en: string; skill_hi: string;
  mandatory: boolean; weight: number;
}
export interface Result { role: string; skill: string; score: number; total: number; }
export interface GapRow extends Req { status: Status; pct: number | null; }

export function statusFor(pct: number | null): Status {
  if (pct === null) return "not_assessed";
  if (pct >= 70) return "demonstrated";
  if (pct >= 40) return "developing";
  return "missing";
}

export function computeGap(reqs: Req[], results: Result[]): GapRow[] {
  return reqs.map((r) => {
    const res = results.find((x) => x.role === r.role && x.skill === r.skill);
    const pct = res && res.total > 0 ? Math.round((res.score / res.total) * 100) : null;
    return { ...r, pct, status: statusFor(pct) };
  });
}

export async function loadGapData() {
  const [roles, reqs, results] = await Promise.all([
    supabase.from("job_roles").select("*"),
    supabase.from("role_skill_requirements").select("*"),
    supabase.from("assessment_results").select("role, skill, score, total"),
  ]);
  const err = roles.error || reqs.error || results.error;
  if (err) throw err;
  return {
    roles: roles.data ?? [],
    reqs: (reqs.data ?? []) as Req[],
    results: (results.data ?? []) as Result[],
  };
}