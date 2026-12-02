// Written with Claude Code
// Requirement 2, "Hello styles": every token and shared component state.
import { useState, type ReactNode } from 'react';
import {
  Button,
  Card,
  ExternalLink,
  GroupDot,
  IconButton,
  Page,
  SegmentedToggle,
  SetupStepRow,
  SidePanel,
  StatusChip,
  StoryPicture,
  TagToggle,
  TextLink,
  WordLimitChip,
  linkClasses,
  OwnApplicationChip,
  toast,
} from '@/components';
import { icons } from '@/components/icons';
import { VersionTabLink } from '@/features/essays/VersionTabLink';
import { FinishSetupDialog } from '@/features/grid/FinishSetupDialog';
import { cn } from '@/lib/cn';
import { contrastRatio } from '@/lib/contrast';
import {
  colorLabels,
  colors,
  groupColorOrder,
  groupColors,
  pictureKeys,
  pictureName,
  serifSizes,
  storyColors,
  textPairs,
  uiSizes,
  weights,
  type ColorName,
} from '@/styles/tokens';

// Literal class names so Tailwind generates them.
const uiSizeClass: Record<string, string> = {
  '12': 'text-12',
  '13': 'text-13',
  '14': 'text-14',
  '16': 'text-16',
  '18': 'text-18',
};
const serifSizeClass: Record<string, string> = {
  draft: 'text-draft',
  'title-sm': 'text-title-sm',
  title: 'text-title',
};

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mb-12">
      <h2 className="mb-4 font-serif text-title-sm font-semibold">{title}</h2>
      {children}
    </section>
  );
}

function Swatch({ hex, name, sub }: { hex: string; name: string; sub?: string }) {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-white">
      <div className="h-16 border-b border-border" style={{ backgroundColor: hex }} />
      <div className="p-3">
        <p className="text-13 font-semibold">{name}</p>
        <p className="text-12 text-muted">
          {hex}
          {sub && ` (${sub})`}
        </p>
      </div>
    </div>
  );
}

export default function StylesPage() {
  const [tags, setTags] = useState<Record<string, boolean>>({ Curiosity: true });
  const [mainEssay, setMainEssay] = useState<Record<string, boolean>>({ Penn: true, Rice: false });
  const [view, setView] = useState<'essay' | 'school'>('essay');
  const [dialog, setDialog] = useState(false);
  const [panel, setPanel] = useState(false);

  return (
    <Page title="Hello styles" heading="Hello styles">
      <Section title="Colors">
        <div className="grid grid-cols-3 gap-3 xl:grid-cols-5">
          {(Object.keys(colors) as ColorName[]).map((k) => (
            <Swatch key={k} hex={colors[k]} name={colorLabels[k]} sub={k} />
          ))}
        </div>
      </Section>

      <Section title="Prompt group colors">
        <div className="grid grid-cols-3 gap-3 xl:grid-cols-6">
          {groupColorOrder.map((k) => (
            <div
              key={k}
              className="rounded-xl border-2 p-3"
              style={{ backgroundColor: groupColors[k].fill, borderColor: groupColors[k].stroke }}
            >
              <p className="mb-1 flex items-center gap-2 text-13 font-semibold">
                <GroupDot colorKey={k} />
                {groupColors[k].name}
              </p>
              <p className="text-12 text-ink">
                Fill {groupColors[k].fill}
                <br />
                Stroke {groupColors[k].stroke}
              </p>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Story pictures">
        <div className="flex flex-wrap gap-6">
          {pictureKeys.map((k) => (
            <div key={k} className="flex items-center gap-3">
              <StoryPicture pictureKey={k} size={64} label={pictureName(k)} />
              <StoryPicture pictureKey={k} label={`${pictureName(k)} tile`} />
              <StoryPicture pictureKey={k} variant="glyph" label={`${pictureName(k)} glyph`} />
              <div className="text-12">
                <p className="text-13 font-semibold">{storyColors[k].name}</p>
                <p className="text-muted">Tint {storyColors[k].tint}</p>
                <p className="text-muted">Glyph {storyColors[k].glyph}</p>
              </div>
            </div>
          ))}
        </div>
        <p className="mt-6 mb-3 text-13 text-muted">
          Once all five pictures are used, new stories reuse a picture in another picture's tint.
        </p>
        <div className="flex flex-col gap-3">
          {pictureKeys.map((k) => (
            <div key={k} className="flex items-center gap-3">
              <span className="w-44 text-13 font-semibold">{pictureName(k)}</span>
              {pictureKeys
                .filter((t) => t !== k)
                .map((t) => (
                  <StoryPicture
                    key={t}
                    pictureKey={k}
                    tint={t}
                    size={48}
                    label={`${pictureName(k)} in ${storyColors[t].name} tint`}
                  />
                ))}
            </div>
          ))}
        </div>
      </Section>

      <Section title="Type: Inter (UI)">
        <Card className="flex flex-col gap-3">
          {uiSizes.map((s) =>
            weights.map((w) => (
              <p
                key={`${s.name}-${w.value}`}
                className={cn('font-sans', uiSizeClass[s.name], w.className)}
              >
                Inter {s.size}/{s.lineHeight} {w.name}: Find my prompts, 37 prompts → 6 essays
              </p>
            )),
          )}
        </Card>
      </Section>

      <Section title="Type: Source Serif 4 (titles and drafts)">
        <Card className="flex flex-col gap-4">
          {serifSizes.map((s) =>
            weights.map((w) => (
              <p
                key={`${s.name}-${w.value}`}
                className={cn('font-serif', serifSizeClass[s.name], w.className)}
              >
                {s.size}/{s.lineHeight} {w.name} ({s.use}): Stories by school
              </p>
            )),
          )}
        </Card>
      </Section>

      <Section title="Text contrast (WCAG AA, 4.5:1)">
        <Card padded={false}>
          <table className="w-full text-13">
            <thead>
              <tr className="border-b border-border text-left">
                <th className="p-3 font-semibold">Pair</th>
                <th className="p-3 font-semibold">Sample</th>
                <th className="p-3 font-semibold">Ratio</th>
                <th className="p-3 font-semibold">AA</th>
              </tr>
            </thead>
            <tbody>
              {textPairs.map((p) => {
                const r = contrastRatio(p.text, p.bg);
                return (
                  <tr key={p.label} className="border-b border-border last:border-0">
                    <td className="p-3">{p.label}</td>
                    <td className="p-3">
                      <span
                        className="rounded-md px-2 py-1"
                        style={{ color: p.text, backgroundColor: p.bg }}
                      >
                        Sample text
                      </span>
                    </td>
                    <td className="p-3">{r.toFixed(2)}:1</td>
                    <td className="p-3">
                      {r >= 4.5 ? (
                        <StatusChip tone="green">Pass</StatusChip>
                      ) : (
                        <StatusChip tone="terracotta">Fail</StatusChip>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>
      </Section>

      <Section title="Icons (44 × 44 px hit area)">
        <div className="grid grid-cols-4 gap-3 xl:grid-cols-8">
          {icons.map(({ name, icon, use, source }) => (
            <div
              key={name}
              className="flex flex-col items-center gap-1 rounded-xl border border-border bg-white p-3 text-center"
            >
              <IconButton
                icon={icon}
                label={name}
                className="outline-1 outline-edge outline-dashed"
              />
              <p className="text-12 font-semibold">{name}</p>
              <p className="text-12 text-muted">{use}</p>
              {source === 'lucide' && (
                <p className="text-12 text-marigold-text">lucide (not in Figma)</p>
              )}
            </div>
          ))}
        </div>
      </Section>

      <Section title="Buttons">
        <Card>
          <table className="text-13">
            <thead>
              <tr className="text-left text-muted">
                <th className="pr-6 pb-3 font-semibold" />
                {['Default', 'Hover', 'Pressed', 'Disabled'].map((h) => (
                  <th key={h} className="pr-6 pb-3 font-semibold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(['primary', 'secondary'] as const).map((v) => (
                <tr key={v}>
                  <th className="pr-6 pb-3 text-left font-semibold capitalize">{v}</th>
                  <td className="pr-6 pb-3">
                    <Button variant={v}>Find my prompts</Button>
                  </td>
                  <td className="pr-6 pb-3">
                    <Button variant={v} demoState="hover">
                      Find my prompts
                    </Button>
                  </td>
                  <td className="pr-6 pb-3">
                    <Button variant={v} demoState="pressed">
                      Find my prompts
                    </Button>
                  </td>
                  <td className="pr-6 pb-3">
                    <Button variant={v} disabled>
                      Find my prompts
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </Section>

      <Section title="Links">
        <Card className="flex items-center gap-8">
          <TextLink to="/styles">Default link</TextLink>
          <span className={cn(linkClasses, 'text-teal-dark underline')}>Hover (underline)</span>
          <ExternalLink href="https://docs.google.com">Open in Google Docs</ExternalLink>
        </Card>
      </Section>

      <Section title="Chips">
        <Card className="flex flex-col gap-5">
          <div className="flex items-center gap-3">
            <span className="w-32 text-13 text-muted">Word limit</span>
            <WordLimitChip count={170} limit={200} />
            <WordLimitChip count={170} limit={250} />
            <WordLimitChip count={170} limit={150} />
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="w-32 text-13 text-muted">Status</span>
            <StatusChip>37 prompts from 18 schools</StatusChip>
            <StatusChip tone="teal">Current</StatusChip>
            <StatusChip tone="marigold">In 2 groups</StatusChip>
            <StatusChip tone="terracotta">Same story twice</StatusChip>
            <StatusChip tone="green">Complete</StatusChip>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="w-32 text-13 text-muted">Tag toggles</span>
            {['Leadership', 'Family', 'Curiosity', 'Culture', 'Resilience', 'Creativity'].map(
              (t) => (
                <TagToggle
                  key={t}
                  pressed={!!tags[t]}
                  onToggle={(on) => setTags({ ...tags, [t]: on })}
                >
                  {t}
                </TagToggle>
              ),
            )}
          </div>
          <div className="flex items-center gap-3">
            <span className="w-32 text-13 text-muted">Segmented</span>
            <SegmentedToggle
              label="Show prompts"
              value={view}
              onChange={setView}
              options={[
                { value: 'essay', label: 'By essay' },
                { value: 'school', label: 'By school' },
              ]}
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="w-32 text-13 text-muted">Main essay schools</span>
            {Object.keys(mainEssay).map((name) => (
              <TagToggle
                key={name}
                pressed={!!mainEssay[name]}
                onToggle={(on) => setMainEssay({ ...mainEssay, [name]: on })}
              >
                {name}
              </TagToggle>
            ))}
            <OwnApplicationChip>MIT</OwnApplicationChip>
          </div>
        </Card>
      </Section>

      <Section title="Version tabs">
        <Card>
          <nav aria-label="Versions (example)" className="flex gap-2">
            <VersionTabLink
              to="/styles"
              active
              label="Penn 150"
              chip={<WordLimitChip count={142} limit={150} />}
            />
            <VersionTabLink
              to="/styles"
              active={false}
              label="Rice 250"
              chip={<WordLimitChip count={268} limit={250} />}
            />
            <VersionTabLink
              to="/styles"
              active={false}
              label="Duke 200"
              chip={<WordLimitChip count={150} limit={200} />}
            />
          </nav>
        </Card>
      </Section>

      <Section title="Setup steps">
        <Card className="w-64">
          <SetupStepRow number={1} label="Schools" state="done" to="/styles" />
          <SetupStepRow number={2} label="Main essay" state="done" to="/styles" />
          <SetupStepRow number={3} label="Prompt groups" state="current" />
          <SetupStepRow number={4} label="Stories by school" state="upcoming" />
        </Card>
      </Section>

      <Section title="Toast, dialog and side panel">
        <div className="flex gap-3">
          <Button
            variant="secondary"
            onClick={() => toast('Sorted 34 prompts', { onUndo: () => toast('Sort undone.') })}
          >
            Show a toast
          </Button>
          <Button variant="secondary" onClick={() => setDialog(true)}>
            Open a dialog
          </Button>
          <Button variant="secondary" onClick={() => setPanel(true)}>
            Open a side panel
          </Button>
        </div>
      </Section>

      <FinishSetupDialog
        open={dialog}
        lines={['6 essays still need a story.']}
        onFinish={() => setDialog(false)}
        onClose={() => setDialog(false)}
      />
      <SidePanel
        open={panel}
        onClose={() => setPanel(false)}
        title="Add a story"
        footer={
          <>
            <Button variant="secondary" onClick={() => setPanel(false)}>
              Cancel
            </Button>
            <Button onClick={() => setPanel(false)}>Save story</Button>
          </>
        }
      >
        <label className="flex flex-col gap-1.5 text-13 font-semibold">
          Story name
          <input className="h-11 rounded-lg border border-border px-3 font-normal" />
        </label>
      </SidePanel>
    </Page>
  );
}
