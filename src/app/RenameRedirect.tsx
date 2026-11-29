// Written with Claude Code
// Sends an old URL to its renamed path, keeping the query (?view=school) and hash.
import { Navigate, useLocation } from 'react-router-dom';

export function RenameRedirect({ to }: { to: string }) {
  const { search, hash } = useLocation();
  return <Navigate to={`${to}${search}${hash}`} replace />;
}
