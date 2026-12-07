// Written with Claude Code
// Signed-out landing page at "/" (Figma "Landing (signed out)"). The two
// previews are static pictures of the app: nothing in them can be clicked.
import { useEffect, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, StoryPicture, TextLink, WordLimitChip, storyTintClass } from '@/components';
import { cn } from '@/lib/cn';
import type { PictureKey } from '@/styles/tokens';

/** Side padding: 24 px on narrow screens, 80 px from 900 px up (Figma). */
const PAD = 'px-6 min-[900px]:px-20';

function StartButtons({ reverse = false }: { reverse?: boolean }) {
  const navigate = useNavigate();
  const toSignIn = () => navigate('/sign-in');
  const start = (
    <Button key="start" onClick={toSignIn}>
      Get started
    </Button>
  );
  const signIn = (
    <Button key="sign-in" variant="secondary" onClick={toSignIn}>
      Sign in
    </Button>
  );
  return <>{reverse ? [signIn, start] : [start, signIn]}</>;
}

// ---- Stories by school preview -------------------------------------------

const STORY_NAMES: Record<PictureKey, string> = {
  radio: 'Radio story',
  water: 'Water story',
  teach: 'Teaching story',
  shop: 'Shop story',
  pagume: 'Pagume story',
};
const COLUMNS = ['Main essay', 'Why us?', 'Community', 'Identity'];
const ROWS: { school: string; due: string; cells: (PictureKey | null)[]; repeat?: PictureKey }[] = [
  { school: 'Duke', due: 'Due Nov 15', cells: ['radio', 'water', 'teach', null] },
  { school: 'Rice', due: 'Due Nov 15', cells: ['radio', 'water', 'teach', 'pagume'] },
  { school: 'Penn', due: 'Due Jan 1', cells: ['radio', null, 'shop', 'radio'], repeat: 'radio' },
  { school: 'Yale', due: 'Due Jan 1', cells: ['radio', 'water', null, 'pagume'] },
];
/** 96 px school column, four 92 px story columns, 8 px apart (Figma). */
const GRID = 'grid grid-cols-[96px_repeat(4,92px)] items-center gap-2';

function Cell({ story, repeat }: { story: PictureKey | null; repeat: boolean }) {
  if (!story) return <span className="h-10" />;
  return (
    <span
      role="img"
      aria-label={repeat ? `${STORY_NAMES[story]}, repeated` : STORY_NAMES[story]}
      className={cn(
        'flex h-10 items-center justify-center gap-1.5 rounded-md',
        storyTintClass[story],
        repeat && 'border-2 border-terracotta',
      )}
    >
      {[0, 1, 2].map((i) => (
        <StoryPicture key={i} pictureKey={story} variant="glyph" size={18} />
      ))}
    </span>
  );
}

function StoriesPreview() {
  return (
    <figure
      aria-label="Stories by school preview"
      className="flex min-w-0 flex-1 flex-col gap-3.5 overflow-x-auto rounded-xl border border-border bg-white px-6 py-[22px]"
    >
      <p className="font-serif text-title-sm font-semibold">Stories by school</p>
      <div className={GRID}>
        <span />
        {COLUMNS.map((c) => (
          <span key={c} className="text-12 font-semibold text-muted-strong">
            {c}
          </span>
        ))}
      </div>
      {ROWS.map((row) => (
        <div key={row.school} className={GRID}>
          <span className="flex flex-col gap-0.5">
            <span className="flex items-center gap-1.5">
              <span
                className={cn('text-14 font-semibold', row.repeat ? 'text-terracotta' : 'text-ink')}
              >
                {row.school}
              </span>
              {row.repeat && (
                <span aria-hidden="true" className="size-[7px] rounded-full bg-terracotta" />
              )}
            </span>
            <span className="text-[11px] leading-[14px] text-muted">{row.due}</span>
          </span>
          {row.cells.map((story, i) => (
            <Cell key={i} story={story} repeat={!!story && story === row.repeat} />
          ))}
        </div>
      ))}
      <p className="self-start rounded-full border border-terracotta bg-terracotta-fill px-3 py-1.5 text-13 font-semibold whitespace-nowrap text-terracotta">
        Penn hears the radio story twice
      </p>
    </figure>
  );
}

// ---- Feature previews ----------------------------------------------------

const SIDES: { tag: string; dots: number; label: string; shown: boolean }[] = [
  { tag: 'Leadership', dots: 1, label: 'Teaching my brothers', shown: true },
  { tag: 'Curiosity', dots: 2, label: 'Shop ledger, main essay', shown: true },
  { tag: 'Culture', dots: 0, label: 'Not shown', shown: false },
];

function SchoolViewPreview() {
  return (
    <div className="flex flex-col gap-2.5 rounded-[10px] border border-border bg-paper px-[18px] py-4">
      <p className="text-[15px] leading-[22px] font-semibold">Penn reads 3 essays</p>
      <ul className="flex flex-col gap-2.5">
        {SIDES.map((s) => (
          <li key={s.tag} className="flex items-center gap-3 text-13">
            <span className="w-[84px] shrink-0 font-semibold">{s.tag}</span>
            <span className="flex shrink-0 gap-1" role="img" aria-label={`${s.dots} of 3 essays`}>
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className={cn(
                    'size-[9px] rounded-full border border-muted-strong',
                    i < s.dots ? 'bg-muted-strong' : 'bg-white',
                  )}
                />
              ))}
            </span>
            <span
              className={cn('min-w-0', s.shown ? 'text-muted' : 'font-semibold text-marigold-text')}
            >
              {s.label}
            </span>
          </li>
        ))}
      </ul>
      <p className="self-start rounded-full bg-marigold-tint px-2.5 py-[5px] text-12 font-semibold text-marigold-text">
        Pagume could show culture here
      </p>
    </div>
  );
}

const VERSIONS = [
  { name: 'Duke 250', count: 170, limit: 250 },
  { name: 'Rice 200', count: 190, limit: 200 },
  { name: 'Penn 150', count: 170, limit: 150 },
];

function VersionsPreview() {
  return (
    <div className="flex flex-wrap gap-3 rounded-[10px] border border-border bg-paper px-[18px] py-4">
      {VERSIONS.map((v) => (
        <div key={v.name} className="flex min-w-[100px] flex-1 flex-col items-start gap-2">
          <p className="text-14 font-semibold">{v.name}</p>
          <WordLimitChip count={v.count} limit={v.limit} />
        </div>
      ))}
    </div>
  );
}

function FeatureCard({
  title,
  body,
  children,
}: {
  title: string;
  body: string;
  children: ReactNode;
}) {
  return (
    <section className="flex min-w-0 flex-1 flex-col gap-3 rounded-xl border border-border bg-white px-7 pt-[26px] pb-7">
      <h3 className="font-serif text-[22px] leading-7 font-semibold">{title}</h3>
      <p className="text-[15px] leading-[23px] text-muted-strong">{body}</p>
      {children}
    </section>
  );
}

// ---- Page ----------------------------------------------------------------

const STATS = [
  { n: '13 of 15', label: 'apply to 11 or more schools' },
  { n: '13 of 15', label: 'see the same question asked in different words' },
  { n: '7 of 15', label: 'had told one school the same story twice', alert: true },
];

const STEPS = [
  { title: 'Add your schools', body: 'Loom pulls their prompts, word limits and deadlines.' },
  {
    title: 'Set up your main essay',
    body: 'Most of your schools read it, so it counts everywhere.',
  },
  { title: 'Group your prompts', body: 'Same question, one essay. 37 prompts become about 6.' },
  {
    title: 'Match stories to schools',
    body: 'See which story each school hears, and fix repeats.',
  },
];

export default function LandingPage() {
  useEffect(() => {
    document.title = 'Loom';
  }, []);

  return (
    <div className="min-h-full bg-paper">
      <header className={cn('flex items-center justify-between border-b border-border py-5', PAD)}>
        <p className="text-18 font-semibold">Loom</p>
        <div className="flex items-center gap-3">
          <StartButtons reverse />
        </div>
      </header>

      <section
        className={cn(
          'flex flex-col gap-14 py-18 min-[900px]:flex-row min-[900px]:items-center',
          PAD,
        )}
      >
        <div className="flex max-w-[500px] shrink-0 flex-col items-start gap-5">
          <p className="text-12 font-semibold tracking-[1px] text-teal">
            FOR STUDENTS APPLYING TO US COLLEGES
          </p>
          <h1 className="font-serif text-[48px] leading-[56px] font-semibold">
            Write a few strong essays instead of 37.
          </h1>
          <p className="max-w-[480px] text-18 leading-7 text-muted-strong">
            Loom groups your supplemental prompts into a few essays and shows which story each
            school will hear, so no school hears the same one twice.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <StartButtons />
          </div>
          <p className="max-w-[480px] text-13 text-muted">
            Free. Loom never writes your essays: the stories and words are yours.
          </p>
        </div>
        <StoriesPreview />
      </section>

      <section className={cn('flex flex-col gap-5 border-y border-border bg-white py-10', PAD)}>
        <ul className="flex flex-col gap-10 min-[900px]:flex-row">
          {STATS.map((s) => (
            <li key={s.label} className="flex flex-1 flex-col gap-1.5">
              <span
                className={cn(
                  'font-serif text-[36px] leading-[44px] font-semibold',
                  s.alert ? 'text-terracotta' : 'text-ink',
                )}
              >
                {s.n}
              </span>
              <span className="text-[15px] leading-[22px] text-muted-strong">{s.label}</span>
            </li>
          ))}
        </ul>
        <p className="text-13 text-muted">From our survey of 15 applicants, fall 2026.</p>
      </section>

      <section className={cn('flex flex-col gap-7 pt-18 pb-10', PAD)}>
        <h2 className="font-serif text-title font-semibold">How it works</h2>
        <ol className="flex flex-col gap-5 min-[900px]:flex-row">
          {STEPS.map((s, i) => (
            <li
              key={s.title}
              className="flex flex-1 flex-col items-start gap-2.5 rounded-xl border border-border bg-white px-5 pt-5 pb-[22px]"
            >
              <span className="flex size-7 items-center justify-center rounded-full bg-teal text-13 font-semibold text-white">
                {i + 1}
              </span>
              <h3 className="text-16 font-semibold">{s.title}</h3>
              <p className="text-14 leading-[21px] text-muted-strong">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <div className={cn('flex flex-col gap-5 pt-8 pb-18 min-[900px]:flex-row', PAD)}>
        <FeatureCard
          title="See what each school learns"
          body="Pick a school to see the sides of you it hears, and which side it never does."
        >
          <SchoolViewPreview />
        </FeatureCard>
        <FeatureCard
          title="One version per school"
          body="Write each essay once, then trim a version for every school’s word limit."
        >
          <VersionsPreview />
        </FeatureCard>
      </div>

      <section
        className={cn('flex flex-col items-center gap-4 bg-teal-tint py-16 text-center', PAD)}
      >
        <h2 className="font-serif text-[32px] leading-10 font-semibold">
          Start with your schools.
        </h2>
        <p className="text-16 text-muted-strong">Add them, and Loom finds their prompts.</p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <StartButtons />
        </div>
      </section>

      <footer
        className={cn(
          'flex flex-col gap-2 pt-6 pb-7 min-[900px]:flex-row min-[900px]:items-center min-[900px]:justify-between',
          PAD,
        )}
      >
        <p className="text-14 font-semibold">Loom</p>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-13">
          <TextLink to="/privacy">Privacy policy</TextLink>
          <TextLink to="/terms">Terms of service</TextLink>
          <p className="text-muted">A CIS 4120 project at the University of Pennsylvania</p>
        </div>
      </footer>
    </div>
  );
}
