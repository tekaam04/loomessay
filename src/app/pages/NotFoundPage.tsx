// Written with Claude Code
import { Page, TextLink } from '@/components';

export default function NotFoundPage() {
  return (
    <Page title="Page not found">
      <p className="mb-4 text-muted">There's no page at this address.</p>
      <TextLink to="/">Go to Loom</TextLink>
    </Page>
  );
}
