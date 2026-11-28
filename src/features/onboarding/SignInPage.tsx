// Written with Claude Code
// Sign in (BUILD_GUIDE section 8). Mock only: both buttons sign in the demo
// student locally. Supabase Google OAuth and magic links arrive in Step 2.
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, useDocumentTitle } from '@/components';
import { useUserStore } from '@/app/userStore';

const RESEND_SECONDS = 60;

export default function SignInPage() {
  useDocumentTitle('Sign in');
  const signIn = useUserStore((s) => s.signIn);
  const navigate = useNavigate();
  const [emailSent, setEmailSent] = useState(false);
  const [wait, setWait] = useState(0);

  useEffect(() => {
    if (wait <= 0) return;
    const t = window.setTimeout(() => setWait((w) => w - 1), 1000);
    return () => window.clearTimeout(t);
  }, [wait]);

  const finish = () => {
    signIn();
    navigate('/', { replace: true });
  };

  // Figma "Sign in": 440 px card, teal serif wordmark, 30 px serif heading.
  return (
    <div className="rounded-card border border-border bg-white p-10">
      <p className="mb-6 font-serif text-title-sm font-semibold text-teal">Loom</p>
      <h1 className="mb-4 font-serif text-title font-semibold">
        Plan every college essay in one place
      </h1>
      <p className="mb-10 text-16 text-muted">A few strong essays instead of dozens.</p>
      {!emailSent ? (
        <div className="flex flex-col gap-4">
          <Button onClick={finish}>Continue with Google</Button>
          <Button
            variant="secondary"
            onClick={() => {
              setEmailSent(true);
              setWait(RESEND_SECONDS);
            }}
          >
            Continue with email
          </Button>
          <p className="mt-2 text-12 text-muted">We only use your account to sign you in.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <p className="text-16">Check your email for a sign-in link.</p>
          <button
            type="button"
            disabled={wait > 0}
            onClick={() => setWait(RESEND_SECONDS)}
            className="min-h-hit self-start font-semibold text-teal hover:text-teal-dark hover:underline disabled:text-muted disabled:no-underline"
          >
            {wait > 0 ? `Send again in ${wait}s` : 'Send again'}
          </button>
          {import.meta.env.DEV && (
            <Button variant="secondary" onClick={finish}>
              Open the link (mock)
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
