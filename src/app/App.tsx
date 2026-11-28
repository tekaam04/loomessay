// Written with Claude Code
import { BrowserRouter } from 'react-router-dom';
import { ToastViewport } from '@/components';
import { AppRoutes } from './AppRoutes';
import { DevPanel } from './DevPanel';
import { initAuth } from './userStore';

initAuth();

const showDevPanel = import.meta.env.DEV && import.meta.env.MODE !== 'test';

export function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
      <ToastViewport />
      {showDevPanel && <DevPanel />}
    </BrowserRouter>
  );
}
