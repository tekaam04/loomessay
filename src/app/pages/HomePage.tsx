// Written with Claude Code
import { useNavigate } from 'react-router-dom';
import { Button, Card, Page, TextLink } from '@/components';
import { demoGroups, demoProfile, essayState, schoolsInGroup, studentSchools } from '@/lib/mock';
import { formatDeadlineTime } from '@/lib/timezone';

export default function HomePage() {
  const navigate = useNavigate();
  const next = studentSchools()[0];
  const essays = demoGroups.filter((g) => g.needsStory && schoolsInGroup(g.id).length > 0);
  const done = essays.filter((g) => essayState(g.id) === 'complete').length;
  const suggested =
    essays.find((g) => essayState(g.id) === 'drafting') ??
    essays.find((g) => essayState(g.id) === 'not-started');

  return (
    <Page title="Home" heading={`Hi, ${demoProfile.firstName}`}>
      <div className="mb-6 grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Card>
          <p className="mb-1 text-12 font-semibold text-muted">NEXT DEADLINE</p>
          {next ? (
            <>
              <p className="font-serif text-title-sm font-semibold">{next.name}</p>
              <p className="text-muted-strong">
                {formatDeadlineTime(next.deadlineAt, demoProfile.timeZone)}, your time
              </p>
            </>
          ) : (
            <p className="text-muted">No schools yet.</p>
          )}
        </Card>
        <Card>
          <p className="mb-1 text-12 font-semibold text-muted">ESSAYS</p>
          <p className="font-serif text-title-sm font-semibold">
            {done} of {essays.length} complete
          </p>
          {suggested && (
            <div className="mt-3 flex items-center gap-4">
              <Button onClick={() => navigate(`/essays/${suggested.id}`)}>Start writing</Button>
              <span className="text-13 text-muted">Suggested: {suggested.name}</span>
            </div>
          )}
        </Card>
      </div>
      <TextLink to="/essays">See all essays</TextLink>
    </Page>
  );
}
