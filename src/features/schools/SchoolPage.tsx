// Written with Claude Code
import { useParams } from 'react-router-dom';
import { Card, Page, StatusChip, TextLink } from '@/components';
import { demoPlacements, demoProfile, groupById, promptsForSchool, schoolById } from '@/lib/mock';
import { formatDeadlineTime } from '@/lib/timezone';

export default function SchoolPage() {
  const { schoolId } = useParams();
  const school = schoolById(schoolId);
  if (!school) {
    return (
      <Page title="School not found">
        <p className="mb-4 text-muted">We couldn't find that school.</p>
        <TextLink to="/schools">All schools</TextLink>
      </Page>
    );
  }
  const prompts = promptsForSchool(school.id);
  return (
    <Page
      title={school.shortName}
      heading={school.name}
      actions={
        <TextLink to={`/stories-by-school?school=${school.id}`}>
          View as {school.shortName}
        </TextLink>
      }
    >
      <p className="mb-6 text-muted-strong">
        {school.city}, {school.state} · Closes{' '}
        {formatDeadlineTime(school.deadlineAt, demoProfile.timeZone)}, your time
      </p>
      <ul className="flex flex-col gap-3">
        {prompts.map((p) => {
          const group = groupById(
            demoPlacements.find((pl) => pl.promptId === p.id)?.groupId ?? undefined,
          );
          return (
            <li key={p.id}>
              <Card>
                <div className="mb-2 flex items-center gap-2">
                  <StatusChip>{p.wordLimit} words</StatusChip>
                  {group ? (
                    <TextLink to={`/essays/${group.id}`} className="text-13">
                      {group.name}
                    </TextLink>
                  ) : (
                    <StatusChip tone="marigold">Not grouped</StatusChip>
                  )}
                </div>
                <p>{p.text}</p>
              </Card>
            </li>
          );
        })}
      </ul>
    </Page>
  );
}
