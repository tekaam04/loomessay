// Written with Claude Code
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { useStudentData } from './studentStore';

/** Fixed sidebar + scrolling page area. Pages render their own sticky bottom bar. */
export function AppLayout() {
  // Load the signed-in student's schools, main essay and stories once for every page.
  useStudentData();
  return (
    <div className="h-full">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-white focus:px-3 focus:py-2"
      >
        Skip to content
      </a>
      <Sidebar />
      <main id="main" className="relative ml-sidebar h-full overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
}

/**
 * No sidebar. Centered single column for sign in and the pre-setup questions
 * (Figma "Sign in"); `wide` lets the page use the full width (the landing page).
 */
export function BareLayout({ wide = false }: { wide?: boolean }) {
  if (wide)
    return (
      <main id="main" className="min-h-full">
        <Outlet />
      </main>
    );
  return (
    <main id="main" className="flex min-h-full flex-col items-center justify-center px-6 py-16">
      <div className="w-full max-w-[440px]">
        <Outlet />
      </div>
    </main>
  );
}
