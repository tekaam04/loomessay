// Written with Claude Code
// The 220 px fixed sidebar (BUILD_GUIDE section 9, Figma "Sidebar") in three
// modes: setup (4 numbered steps), daily (main tabs) and edit setup.
// Figma: logo Inter 18 Semi Bold at 24/26; nav 16 px from the edges starting
// at 76 px; 188 × 48 rows; profile button 12 px above the bottom.
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  IconBack,
  IconChevronRight,
  IconEssays,
  IconHome,
  IconMap,
  IconPrompts,
  IconSchools,
  SetupStepRow,
  type IconComponent,
  type SetupStepState,
} from '@/components';
import { cn } from '@/lib/cn';
import { useStudentStore } from './studentStore';
import { useUserStore } from './userStore';
import { SETUP_STEPS, editSetupPath, setupPath, sidebarModeFor, type SetupSlug } from './routes';

/** Which setup step the current URL shows, if any. */
function slugInPath(pathname: string): SetupSlug | undefined {
  const m = pathname.match(/^\/(?:settings\/)?setup\/([^/]+)/);
  return SETUP_STEPS.find((s) => s.slug === m?.[1])?.slug;
}

const DAILY_TABS: { to: string; label: string; icon: IconComponent }[] = [
  { to: '/home', label: 'Home', icon: IconHome },
  { to: '/essays', label: 'Essays', icon: IconEssays },
  { to: '/schools', label: 'Schools', icon: IconSchools },
  { to: '/stories-by-school', label: 'Stories by school', icon: IconMap },
];

/** Figma "Nav item": default / hover / selected. */
function NavItem({
  to,
  label,
  icon: Icon,
  active,
}: {
  to: string;
  label: string;
  icon: IconComponent;
  active?: boolean;
}) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        cn(
          'flex h-12 items-center gap-3 rounded-lg px-3 text-14',
          (active ?? isActive)
            ? 'bg-teal-tint font-semibold text-teal'
            : 'text-muted-strong hover:bg-subtle',
        )
      }
    >
      <Icon size={20} />
      {label}
    </NavLink>
  );
}

function SectionLabel({ children }: { children: string }) {
  return <p className="py-1 pl-3 text-12 font-semibold tracking-label text-muted">{children}</p>;
}

function SetupSteps({ mode }: { mode: 'setup' | 'edit' }) {
  const { pathname } = useLocation();
  const setupStep = useUserStore((s) => s.setupStep);
  const onSlug = slugInPath(pathname);

  return (
    <ol className="flex flex-col gap-1">
      {SETUP_STEPS.map(({ step, slug, label }) => {
        const highlighted = onSlug ? onSlug === slug : mode === 'setup' && step === setupStep;
        let state: SetupStepState;
        // Edit setup: every step is done; the open one shows its number (Figma "Edit setup").
        if (mode === 'edit') state = highlighted ? 'current' : 'done';
        else state = step < setupStep ? 'done' : step === setupStep ? 'current' : 'upcoming';
        const to = mode === 'edit' ? editSetupPath(slug) : setupPath(step);
        return (
          <li key={slug}>
            <SetupStepRow
              number={step}
              label={label}
              state={state}
              to={to}
              highlighted={highlighted}
            />
          </li>
        );
      })}
    </ol>
  );
}

/** Figma "Profile button": 36 px avatar, name, school count, chevron. */
function ProfileButton() {
  const signedIn = useUserStore((s) => s.signedIn);
  const profile = useUserStore((s) => s.profile);
  const schoolCount = useStudentStore((s) => s.list.length);
  if (!signedIn) {
    return (
      <Link
        to="/sign-in"
        className="flex h-12 items-center rounded-lg px-3 text-14 font-semibold text-teal hover:bg-subtle"
      >
        Sign in
      </Link>
    );
  }
  const first = profile?.firstName || profile?.email || 'You';
  const name = profile ? `${profile.firstName} ${profile.lastName}`.trim() || first : '';
  return (
    <NavLink
      to="/profile"
      className={({ isActive }) =>
        cn(
          'flex h-14 items-center gap-2.5 rounded-lg py-2 pr-2.5 pl-2',
          isActive ? 'bg-teal-tint' : 'hover:bg-subtle',
        )
      }
    >
      <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-marigold-tint text-14 font-semibold text-ink">
        {first[0]?.toUpperCase()}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-14 font-semibold text-ink">{name}</span>
        <span className="block text-12 text-muted">
          {schoolCount} {schoolCount === 1 ? 'school' : 'schools'}
        </span>
      </span>
      <IconChevronRight size={16} className="text-muted-strong" />
    </NavLink>
  );
}

export function Sidebar() {
  const { pathname } = useLocation();
  const setupDone = useUserStore((s) => s.setupDone);
  const mode = sidebarModeFor(pathname, setupDone);

  return (
    <aside
      aria-label="Sidebar"
      className="fixed inset-y-0 left-0 z-30 flex w-sidebar flex-col border-r border-border bg-white"
    >
      <div className="h-[76px] px-6 pt-[26px]">
        <Link to="/" className="text-18 font-semibold text-ink">
          Loom
        </Link>
      </div>

      <nav
        aria-label={mode === 'daily' ? 'Main' : 'Setup'}
        className="flex flex-1 flex-col gap-1 overflow-y-auto px-4"
      >
        {mode === 'setup' && (
          <>
            <SectionLabel>SET UP LOOM</SectionLabel>
            <SetupSteps mode="setup" />
            <p className="pt-3 pl-3 text-12 text-muted">More opens after setup.</p>
          </>
        )}
        {mode === 'edit' && (
          <>
            <SectionLabel>EDIT SETUP</SectionLabel>
            <SetupSteps mode="edit" />
            <Link
              to="/home"
              className="mt-2 flex min-h-hit items-center gap-1 self-start rounded-lg px-3 text-13 font-semibold text-teal hover:text-teal-dark hover:underline"
            >
              <IconBack size={14} />
              Back to Home
            </Link>
          </>
        )}
        {mode === 'daily' && (
          <>
            <ul className="flex flex-col gap-1">
              {DAILY_TABS.map((tab) => (
                <li key={tab.to}>
                  <NavItem to={tab.to} label={tab.label} icon={tab.icon} />
                </li>
              ))}
            </ul>
            <div className="mt-6">
              <NavItem to={editSetupPath('schools')} label="Edit setup" icon={IconPrompts} />
            </div>
          </>
        )}
      </nav>

      <div className="px-4 pb-3">
        <ProfileButton />
      </div>
    </aside>
  );
}
