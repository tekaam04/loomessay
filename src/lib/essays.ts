// Written with Claude Code
// Version tabs for an essay group (BUILD_GUIDE sections 7 and 15):
// base, one tab per distinct word limit, and a school-only tab per override.
import { demoOverrides, promptsInGroup, schoolById } from './mock';

export interface VersionTab {
  key: string;
  label: string;
  /** Word limit the chip checks against; base uses the largest limit. */
  limit: number;
  schoolIds: string[];
}

export function versionTabs(groupId: string): VersionTab[] {
  const overridden = new Set(
    demoOverrides.filter((o) => o.groupId === groupId).map((o) => o.schoolId),
  );
  const prompts = promptsInGroup(groupId);
  const byLimit = new Map<number, string[]>();
  for (const p of prompts) {
    if (overridden.has(p.schoolId)) continue;
    const list = byLimit.get(p.wordLimit) ?? [];
    if (!list.includes(p.schoolId)) list.push(p.schoolId);
    byLimit.set(p.wordLimit, list);
  }
  const limits = [...byLimit.keys()].sort((a, b) => a - b);
  const name = (id: string) => schoolById(id)?.shortName ?? id;

  return [
    { key: 'base', label: 'Base draft', limit: Math.max(0, ...limits), schoolIds: [] },
    ...limits.map((limit) => ({
      key: `limit:${limit}`,
      label: `${limit}: ${byLimit.get(limit)!.map(name).join(', ')}`,
      limit,
      schoolIds: byLimit.get(limit)!,
    })),
    ...[...overridden].map((id) => ({
      key: `school:${id}`,
      label: `${name(id)} (own story)`,
      limit: Math.max(0, ...prompts.filter((p) => p.schoolId === id).map((p) => p.wordLimit)),
      schoolIds: [id],
    })),
  ];
}

/** Interim counter until lib/wordCount.ts (Step 7) matches Google Docs. */
export const roughWordCount = (text: string) => (text.trim() ? text.trim().split(/\s+/).length : 0);
