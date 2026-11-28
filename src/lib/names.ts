// Written with Claude Code
// First and last name from Supabase Auth user_metadata (BUILD_GUIDE section 8).
// Mirrors public.names_from_metadata() in supabase/migrations so the client
// fallback (a profile row missing for some reason) fills names the same way.

export interface NameParts {
  firstName: string;
  lastName: string;
}

export function namesFromMetadata(meta: Record<string, unknown> | null | undefined): NameParts {
  const str = (k: string) => (typeof meta?.[k] === 'string' ? (meta[k] as string).trim() : '');
  let firstName = str('given_name');
  let lastName = str('family_name');
  const full = str('full_name') || str('name');
  if (full && (!firstName || !lastName)) {
    const at = full.search(/\s+\S+$/);
    if (at > 0) {
      if (!firstName) firstName = full.slice(0, at).trim();
      if (!lastName) lastName = full.slice(at).trim();
    } else if (!firstName) {
      firstName = full;
    }
  }
  return { firstName, lastName };
}
