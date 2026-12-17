import { computeGap, type GapRow, type Req, type Result } from "./skillGap";

export interface RoleInfo {
  role: string; sector: "green" | "blue";
  title_en: string; title_hi: string;
  description_en: string; description_hi: string;
  safety_critical: boolean;
}

export interface Recommendation {
  role: RoleInfo;
  fit: number;          // 0-100, sirf assessed skills se; unassessed = 0 maana gaya
  confidence: number;   // 0-100, kitne weight ka skill assess hua
  strengths: GapRow[];
  gaps: GapRow[];       // developing + missing + not_assessed
  mandatoryIssues: GapRow[];
  interestMatch: boolean;
}

// Profile.tsx ke interest dropdown ki values (solar, ev, electrical, waste)
// job_roles.role ke same hain, isliye exact match kaafi hai.
export function recommend(
  roles: RoleInfo[], reqs: Req[], results: Result[], interest: string,
): Recommendation[] {
  const chosen = interest.trim().toLowerCase();

  return roles
    .map((role) => {
      const rows = computeGap(reqs.filter((r) => r.role === role.role), results);
      const total = rows.reduce((s, r) => s + r.weight, 0) || 1;
      const earned = rows.reduce((s, r) => s + r.weight * ((r.pct ?? 0) / 100), 0);
      const assessed = rows.filter((r) => r.pct !== null).reduce((s, r) => s + r.weight, 0);

      return {
        role,
        fit: Math.round((earned / total) * 100),
        confidence: Math.round((assessed / total) * 100),
        strengths: rows.filter((r) => r.status === "demonstrated"),
        gaps: rows.filter((r) => r.status !== "demonstrated"),
        mandatoryIssues: rows.filter((r) => r.mandatory && r.status !== "demonstrated"),
        interestMatch: chosen === role.role,
      };
    })
    .sort((a, b) => b.fit + (b.interestMatch ? 10 : 0) - (a.fit + (a.interestMatch ? 10 : 0)))
    .slice(0, 3);
}
