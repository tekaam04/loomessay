// Written with Claude Code
// Shell for the Privacy policy and Terms pages: public (no sign-in), readable
// single column, Loom wordmark home link and links between the two pages.
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { TextLink, useDocumentTitle } from '@/components';

export const CONTACT_EMAIL = 'hello@loomessay.app';
export const LEGAL_UPDATED = 'December 7, 2026';

export function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  useDocumentTitle(title);
  return (
    <div className="mx-auto w-full max-w-[720px] px-6 py-12">
      <Link to="/" className="font-serif text-title-sm font-semibold text-teal hover:underline">
        Loom
      </Link>
      <h1 className="mt-8 mb-2 font-serif text-title font-semibold">{title}</h1>
      <p className="mb-10 text-14 text-muted">Last updated {LEGAL_UPDATED}</p>
      <div className="flex flex-col gap-8 text-16 text-ink">{children}</div>
      <footer className="mt-14 flex flex-wrap gap-x-6 gap-y-2 border-t border-border pt-6 text-14">
        <TextLink to="/">Home</TextLink>
        <TextLink to="/privacy">Privacy policy</TextLink>
        <TextLink to="/terms">Terms of service</TextLink>
      </footer>
    </div>
  );
}

export function Section({ heading, children }: { heading: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="font-serif text-title-sm font-semibold">{heading}</h2>
      {children}
    </section>
  );
}

export function List({ items }: { items: ReactNode[] }) {
  return (
    <ul className="flex list-disc flex-col gap-1.5 pl-6">
      {items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </ul>
  );
}

export const Mail = () => (
  <a href={`mailto:${CONTACT_EMAIL}`} className="font-semibold text-teal hover:underline">
    {CONTACT_EMAIL}
  </a>
);
