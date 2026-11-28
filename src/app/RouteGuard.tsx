// Written with Claude Code
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useShallow } from 'zustand/react/shallow';
import { defaultSchoolViewId } from '@/lib/mock';
import { resolveRedirect } from './guards';
import { selectUserState, useUserStore } from './userStore';

/** Redirects according to section 6 whenever the URL or the mock user changes. */
export function RouteGuard() {
  const { pathname, search } = useLocation();
  const user = useUserStore(useShallow(selectUserState));
  const to = resolveRedirect(pathname, search, user, { defaultSchoolId: defaultSchoolViewId() });
  if (to && to !== pathname + search) return <Navigate to={to} replace />;
  return <Outlet />;
}
