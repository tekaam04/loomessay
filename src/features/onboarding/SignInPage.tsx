// Written with Claude Code
// Sign in (BUILD_GUIDE section 8): Google OAuth or an email magic link, both
// through Supabase Auth. Magic-link emails are sent by Supabase through Resend
// SMTP. After either one, Supabase sends the browser back to "/" and the route
// guard takes the user to the right page.
import { useEffect, useState, type FormEvent } from 'react';
import { Button, TextLink, fieldLabelClass, textFieldClass, useDocumentTitle } from '@/components';
import { supabase } from '@/lib/supabase';

const RESEND_SECONDS = 60;
const redirectTo = () => `${window.location.origin}/`;

type Stage = 'choose' | 'email' | 'sent';

export default function SignInPage() {
  useDocumentTitle('Sign in');
  const [stage, setStage] = useState<Stage>('choose');
  const [email, setEmail] = useState('');
  const [wait, setWait] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (wait <= 0) return;
    const t = window.setTimeout(() => setWait((w) => w - 1), 1000);
    return () => window.clearTimeout(t);
  }, [wait]);

  const google = async () => {
    setError(null);
    setBusy(true);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: redirectTo() },
    });
    // On success the browser is already leaving for Google.
    if (error) {
      setBusy(false);
      setError("Couldn't open Google sign-in. Try again.");
    }
  };

  const sendLink = async () => {
    setError(null);
    setBusy(true);
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: redirectTo(), shouldCreateUser: true },
    });
    setBusy(false);
    if (error) {
      setError(
        error.status === 429
          ? 'Too many sign-in emails. Wait a minute and try again.'
          : "Couldn't send the email. Check the address and try again.",
      );
      return;
    }
    setStage('sent');
    setWait(RESEND_SECONDS);
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (email.trim()) void sendLink();
  };

  // Figma "Sign in": 440 px card, teal serif wordmark, 30 px serif heading.
  return (
    <div className="rounded-card border border-border bg-white p-10">
      <p className="mb-6 font-serif text-title-sm font-semibold text-teal">Loom</p>
      <h1 className="mb-4 font-serif text-title font-semibold">
        Plan every college essay in one place
      </h1>
      <p className="mb-10 text-16 text-muted">A few strong essays instead of dozens.</p>

      {stage === 'choose' && (
        <div className="flex flex-col gap-4">
          <Button onClick={google} disabled={busy}>
            Continue with Google
          </Button>
          <Button variant="secondary" onClick={() => setStage('email')} disabled={busy}>
            Continue with email
          </Button>
          <p className="mt-2 text-12 text-muted">
            We only use your account to sign you in. See the{' '}
            <TextLink to="/privacy">Privacy policy</TextLink> and{' '}
            <TextLink to="/terms">Terms of service</TextLink>.
          </p>
        </div>
      )}

      {stage === 'email' && (
        <form className="flex flex-col gap-4" onSubmit={onSubmit}>
          <label className="flex flex-col gap-1.5">
            <span className={fieldLabelClass}>Email</span>
            <input
              type="email"
              autoComplete="email"
              required
              autoFocus
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={textFieldClass}
              placeholder="you@example.com"
            />
          </label>
          <Button type="submit" disabled={busy || !email.trim()}>
            Send sign-in link
          </Button>
          <button
            type="button"
            onClick={() => {
              setStage('choose');
              setError(null);
            }}
            className="min-h-hit self-start font-semibold text-teal hover:text-teal-dark hover:underline"
          >
            Back
          </button>
        </form>
      )}

      {stage === 'sent' && (
        <div className="flex flex-col gap-4">
          <p className="text-16">Check your email for a sign-in link.</p>
          <p className="text-14 text-muted">We sent it to {email.trim()}.</p>
          <button
            type="button"
            disabled={wait > 0 || busy}
            onClick={() => void sendLink()}
            className="min-h-hit self-start font-semibold text-teal hover:text-teal-dark hover:underline disabled:text-muted disabled:no-underline"
          >
            {wait > 0 ? `Send again in ${wait}s` : 'Send again'}
          </button>
        </div>
      )}

      {error && (
        <p role="alert" className="mt-4 text-14 text-terracotta">
          {error}
        </p>
      )}
    </div>
  );
}
