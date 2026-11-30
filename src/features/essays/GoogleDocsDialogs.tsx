// Written with Claude Code
// "Open in Google Docs" (BUILD_GUIDE section 15): the student saves a Doc
// link per version and it opens in a new tab. There is no Google Drive access
// or syncing. Pasting into a draft is handled by the editor itself (paste.ts).
import { useState } from 'react';
import { Button, Dialog, fieldLabelClass, textFieldClass } from '@/components';

const NOT_LINKED = 'Not linked. Paste again after you edit in Google Docs.';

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
