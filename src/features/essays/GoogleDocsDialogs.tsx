// Written with Claude Code
// "Paste from Google Docs" and "Open in Google Docs" (BUILD_GUIDE section 15).
// Paste keeps paragraphs and drops all formatting by reading only the
// text/plain clipboard data. There is no Google Drive access or syncing: the
// student pastes again after editing in Docs, and saves a Doc link per version.
import { useEffect, useState } from 'react';
import { Button, Dialog, fieldLabelClass, textFieldClass } from '@/components';
import { pasteSummary } from '@/lib/essayVersions';
import { cleanPastedText, wordCount } from '@/lib/wordCount';
import { insertPlainPaste } from './paste';

const NOT_LINKED = 'Not linked. Paste again after you edit in Google Docs.';

interface PasteDialogProps {
  open: boolean;
  onClose: () => void;
  /** The word limits to report against ("200 fits, 250 has room for 80"). */
  limits: number[];
  onUse: (text: string) => void;
  useLabel?: string;
}

/** Mounted only while open, so each opening starts empty. */
export const PasteDialog = (props: PasteDialogProps) =>
  props.open ? <PasteDialogBody {...props} /> : null;

function PasteDialogBody({
  onClose,
  limits,
  onUse,
  useLabel = 'Use as base draft',
}: PasteDialogProps) {
  const [text, setText] = useState('');
  const [counting, setCounting] = useState(false);

  // "Counting words…" for a moment after the text changes, then the summary.
  const change = (next: string) => {
    setText(next);
    setCounting(true);
  };
  useEffect(() => {
    const t = setTimeout(() => setCounting(false), 400);
    return () => clearTimeout(t);
  }, [text]);

  const clean = cleanPastedText(text);
  return (
    <Dialog
      open
      onClose={onClose}
      title="Paste from Google Docs"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button
            disabled={!clean}
            onClick={() => {
              onUse(clean);
              onClose();
            }}
          >
            {useLabel}
          </Button>
        </>
      }
    >
      <p className="mb-3 text-14 text-muted">{NOT_LINKED}</p>
      <label className="sr-only" htmlFor="paste-docs">
        Your essay text
      </label>
      <textarea
        id="paste-docs"
        value={text}
        onChange={(e) => change(e.target.value)}
        onPaste={(e) => insertPlainPaste(e, change)}
        placeholder="Paste your essay here"
        rows={9}
        className="w-full resize-y rounded-lg border border-muted bg-paper px-3.5 py-3 font-serif text-14 leading-6 text-ink outline-none placeholder:text-muted focus:border-2 focus:border-teal focus:px-[13px] focus:py-[11px]"
      />
      {clean && (
        <p
          className="mt-3 rounded-lg bg-subtle px-3 py-2 text-13 text-muted-strong"
          aria-live="polite"
        >
          {counting ? 'Counting words…' : pasteSummary(wordCount(clean), limits)}
        </p>
      )}
    </Dialog>
  );
}

const isDocsUrl = (url: string) => /^https:\/\/docs\.google\.com\/\S+$/i.test(url.trim());

interface DocLinkDialogProps {
  open: boolean;
  onClose: () => void;
  current: string | null;
  versionLabel: string;
  onSave: (url: string | null) => void;
}

/** Mounted only while open, so each opening starts from the saved link. */
export const DocLinkDialog = (props: DocLinkDialogProps) =>
  props.open ? <DocLinkDialogBody {...props} /> : null;

function DocLinkDialogBody({ onClose, current, versionLabel, onSave }: DocLinkDialogProps) {
  const [url, setUrl] = useState(current ?? '');
  const [touched, setTouched] = useState(false);
  const bad = url.trim() !== '' && !isDocsUrl(url);

  return (
    <Dialog
      open
      onClose={onClose}
      title="Open in Google Docs"
      footer={
        <>
          {current && (
            <Button
              variant="secondary"
              onClick={() => {
                onSave(null);
                onClose();
              }}
            >
              Remove link
            </Button>
          )}
          <Button
            disabled={!url.trim() || bad}
            onClick={() => {
              const clean = url.trim();
              onSave(clean);
              window.open(clean, '_blank', 'noopener,noreferrer');
              onClose();
            }}
          >
            Save and open
          </Button>
        </>
      }
    >
      <p className="mb-4 text-14 text-muted">{NOT_LINKED}</p>
      <label htmlFor="doc-link" className={fieldLabelClass}>
        Google Doc for {versionLabel}
      </label>
      <input
        id="doc-link"
        type="url"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        onBlur={() => setTouched(true)}
        placeholder="https://docs.google.com/document/d/…"
        aria-invalid={bad}
        aria-describedby={bad && touched ? 'doc-link-error' : undefined}
        className={`${textFieldClass} mt-2`}
      />
      {bad && touched && (
        <p id="doc-link-error" className="mt-2 text-13 text-terracotta">
          Paste a Google Docs link.
        </p>
      )}
    </Dialog>
  );
}
