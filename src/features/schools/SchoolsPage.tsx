// Written with Claude Code
import { Card, Page, TextLink } from '@/components';
import { demoProfile, promptsForSchool, studentSchools } from '@/lib/mock';
import { formatDeadlineTime } from '@/lib/timezone';

export default function SchoolsPage() {
  const list = studentSchools();
  return (
    <Page title="Schools">
      {list.length === 0 ? (
        <Card>No schools yet. Add schools under Edit setup.</Card>
      ) : (
        <Card padded={false}>
          <ul className="divide-y divide-border">
            {list.map((s) => (
              <li key={s.id} className="flex items-center gap-4 px-5 py-3 hover:bg-paper">
                <TextLink to={`/schools/${s.id}`} className="flex-1">
                  {s.name}
                </TextLink>
                <span className="text-13 text-muted">{promptsForSchool(s.id).length} prompts</span>
                <span className="w-56 text-right text-13 text-muted-strong">
                  {formatDeadlineTime(s.deadlineAt, demoProfile.timeZone)}, your time
                </span>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </Page>
  );
}
