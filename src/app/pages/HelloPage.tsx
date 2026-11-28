// Written with Claude Code
// Requirement 1, "Hello world": inside the app layout, plus one row read from
// the data layer (read live from Supabase).
import { useEffect, useState } from 'react';
import { Card, Page } from '@/components';
import { fetchHelloRow, type HelloRow } from '@/lib/data';
import { demoProfile } from '@/lib/mock';
import { formatDeadlineTime } from '@/lib/timezone';

export default function HelloPage() {
  const [row, setRow] = useState<HelloRow | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    fetchHelloRow()
      .then((r) => live && setRow(r))
      .catch((e: unknown) => live && setError(e instanceof Error ? e.message : 'Could not load'));
    return () => {
      live = false;
    };
  }, []);

  return (
    <Page title="Hello world" heading="Hello World">
      <Card className="max-w-xl">
        <p className="mb-3 text-12 font-semibold text-muted">
          ONE ROW FROM SUPABASE (PUBLIC.SCHOOLS)
        </p>
        {error && <p className="text-terracotta">{error}</p>}
        {!row && !error && <p className="text-muted">Loading…</p>}
        {row && (
          <dl className="grid grid-cols-[120px_1fr] gap-y-1 text-14" data-testid="hello-row">
            <dt className="text-muted">id</dt>
            <dd>{row.id}</dd>
            <dt className="text-muted">name</dt>
            <dd>{row.name}</dd>
            <dt className="text-muted">city</dt>
            <dd>
              {row.city}, {row.state}
            </dd>
            <dt className="text-muted">prompts</dt>
            <dd>{row.promptCount}</dd>
            <dt className="text-muted">deadline</dt>
            <dd>{formatDeadlineTime(row.deadlineAt, demoProfile.timeZone)} (Mekelle time)</dd>
          </dl>
        )}
      </Card>
    </Page>
  );
}
