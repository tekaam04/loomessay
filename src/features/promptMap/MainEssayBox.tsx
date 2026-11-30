// Written with Claude Code
// The fixed Main essay box under the tray (Figma "Main essay box"): dark
// outline and a "Fixed" tag. Its card (story picture, Common App prompt, word
// limit and school count) opens the Main essay step. "Not reading it" only names
// the schools. It is not draggable and nothing can be dropped on it.
import { Link } from 'react-router-dom';
import { StoryPicture } from '@/components';
import { listSchools, useStudentStore } from '@/app/studentStore';
import type { StepMode } from '@/app/StepBar';
import { MAIN_ESSAY_WORD_LIMIT } from '@/lib/commonApp';
import { mainEssaySchools, notReadingMainEssay } from '@/lib/mainEssay';

export function MainEssayBox({ mode }: { mode: StepMode }) {
  const catalog = useStudentStore((s) => s.catalog);
  const list = useStudentStore((s) => s.list);
  const mainEssay = useStudentStore((s) => s.mainEssay);
  const stories = useStudentStore((s) => s.stories);
  const schools = listSchools({ catalog, list });
  const story = stories.find((s) => s.id === mainEssay?.storyId);
  const reading = mainEssaySchools(schools, list).length;
  const notReading = notReadingMainEssay(schools, list);
  const to = mode === 'edit' ? '/settings/setup/main-essay' : '/setup/main-essay';

  return (
    <section
      aria-label="Main essay (fixed)"
      className="flex flex-col gap-2.5 rounded-[18px] border-[1.5px] border-ink bg-paper p-4"
    >
      <p className="flex items-center gap-2 text-13 font-semibold">
        Main essay
        <span className="rounded-md bg-white px-1.5 text-12 font-semibold text-muted">Fixed</span>
      </p>
      <Link
        to={to}
        className="flex items-center gap-2.5 rounded-xl border border-border bg-white p-2.5 hover:bg-subtle"
      >
        <StoryPicture
          pictureKey={story?.pictureKey ?? null}
          pictureUrl={story?.pictureUrl}
          tint={story?.pictureTint}
          variant="glyph"
          size={20}
        />
        <span className="min-w-0">
          <span className="block text-13 font-semibold text-ink">
            {mainEssay?.commonAppPrompt
              ? `Common App prompt ${mainEssay.commonAppPrompt}`
              : 'Choose a Common App prompt'}
          </span>
          <span className="block text-12 text-muted">
            {mainEssay?.wordLimit ?? MAIN_ESSAY_WORD_LIMIT} words, {reading}{' '}
            {reading === 1 ? 'school' : 'schools'}
          </span>
        </span>
      </Link>
      {notReading.length > 0 && (
        <>
          <div className="h-px bg-border" />
          <p className="text-12 font-semibold text-muted">Not reading it</p>
          <ul className="flex flex-col gap-1.5 text-13">
            {notReading.map(({ school, reason }) => (
              <li
                key={school.id}
                className={reason === 'own application' ? 'text-ink' : 'text-muted'}
              >
                {school.shortName} ({reason})
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
