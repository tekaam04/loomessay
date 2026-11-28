// Written with Claude Code
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useShallow } from 'zustand/react/shallow';
import { isPublicPath, resolveRedirect } from './guards';
import { selectUserState, useUserStore } from './userStore';

/**
 * Redirects according to section 6 whenever the URL or the user changes.
 * Waits for the first Supabase session check so a reload never bounces a
 * signed-in user through /sign-in.
 */
export function RouteGuard() {
  const { pathname, search } = useLocation();
  const user = useUserStore(useShallow(selectUserState));
  const authReady = useUserStore((s) => s.authReady);
  if (!authReady && !isPublicPath(pathname)) {
    return (
      <p role="status" className="p-10 text-14 text-muted">
        Loading…
      </p>
    );
  }
  const to = resolveRedirect(pathname, search, user);
  if (to && to !== pathname + search) return <Navigate to={to} replace />;
  return <Outlet />;
}
