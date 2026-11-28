// Written with Claude Code
import { useSearchParams } from 'react-router-dom';
import { Card, EssayStatusChip, GroupDot, Page, SegmentedToggle, TextLink } from '@/components';
import {
  demoGroups,
  essayState,
  groupsForSchool,
  schoolsInGroup,
  studentSchools,
} from '@/lib/mock';

type View = 'essay' | 'school';

export default function EssaysPage() {
  const [params, setParams] = useSearchParams();
  const view: View = params.get('view') === 'school' ? 'school' : 'essay';
  const essays = demoGroups.filter((g) => g.needsStory && schoolsInGroup(g.id).length > 0);

  return (
    <Page
      title="Essays"
      actions={
        <SegmentedToggle<View>
          label="Show essays"
          value={view}
          onChange={(v) => setParams(v === 'school' ? { view: 'school' } : {}, { replace: true })}
          options={[
            { value: 'essay', label: 'By essay' },
            { value: 'school', label: 'By school' },
          ]}
        />
      }
    >
      {essays.length === 0 ? (
        <Card>No essays yet. Group your prompts on the prompt map first.</Card>
      ) : view === 'essay' ? (
        <ul className="flex flex-col gap-3">
          {essays.map((g) => (
            <li key={g.id}>
              <Card className="flex items-center gap-3">
                <GroupDot colorKey={g.colorKey} />
                <TextLink to={`/essays/${g.id}`} className="text-16">
                  {g.name}
                </TextLink>
                <span className="text-13 text-muted">{schoolsInGroup(g.id).length} schools</span>
                <span className="ml-auto">
                  <EssayStatusChip status={essayState(g.id)} />
                </span>
              </Card>
            </li>
          ))}
        </ul>
      ) : (
        <div className="grid grid-cols-2 gap-4 xl:grid-cols-3">
          {studentSchools().map((s) => (
            <Card key={s.id}>
              <p className="mb-2 font-semibold">{s.shortName}</p>
              <ul className="flex flex-col gap-1 text-13">
                {groupsForSchool(s.id)
                  .filter((g) => g.needsStory)
                  .map((g) => (
                    <li key={g.id} className="flex items-center gap-2">
                      <GroupDot colorKey={g.colorKey} />
                      <TextLink to={`/essays/${g.id}`}>{g.name}</TextLink>
                    </li>
                  ))}
              </ul>
            </Card>
          ))}
        </div>
      )}
    </Page>
  );
}
