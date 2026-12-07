// Written with Claude Code
// Terms of service (public).
import { TextLink } from '@/components';
import { LegalPage, List, Mail, Section } from './LegalPage';

export default function TermsPage() {
  return (
    <LegalPage title="Terms of service">
      <p>
        Loom (loomessay.app) is a free tool for planning college application essays, built as a
        student project for CIS 4120 at the University of Pennsylvania. By using Loom you agree to
        these terms.
      </p>

      <Section heading="Your work is yours">
        <p>
          You own your stories, essays and pictures. You let Loom store and show them to you so the
          app can work. Loom does not publish them or claim any rights to them. How Loom handles
          your data is in the <TextLink to="/privacy">Privacy policy</TextLink>.
        </p>
      </Section>

      <Section heading="Check deadlines and prompts yourself">
        <p>
          Loom is not connected to any college, the Common App or the UC application. School
          prompts, word limits and deadlines in Loom may be out of date or wrong. Always check them
          on each school’s official website before you submit. Loom does not affect admission
          decisions.
        </p>
      </Section>

      <Section heading="Using Loom fairly">
        <List
          items={[
            'Use your own account, and keep your sign-in links to yourself.',
            'Do not try to reach other people’s data or break the service.',
            'Do not upload anything illegal or anything you do not have the right to share.',
          ]}
        />
        <p>Accounts that break these rules may be closed.</p>
      </Section>

      <Section heading="Keep your own copy">
        <p>
          Loom is a class project. It may change, pause or shut down, and it has no backups you can
          rely on. Keep your own copy of anything important, for example in Google Docs.
        </p>
      </Section>

      <Section heading="No warranty">
        <p>
          Loom is provided as is, without any warranty. To the extent the law allows, the project
          team is not liable for any loss from using Loom, including lost work, missed deadlines or
          admission results.
        </p>
      </Section>

      <Section heading="Changes and contact">
        <p>
          If these terms change, the date at the top changes too. Using Loom after that means you
          accept the new terms. Questions: <Mail />.
        </p>
      </Section>
    </LegalPage>
  );
}
