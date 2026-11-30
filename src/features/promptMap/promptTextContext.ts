// Written with Claude Code
// Lets a prompt card open its full text in the popover owned by
// PromptTextProvider (PromptPopover.tsx), without passing a handler down.
import { createContext, useContext } from 'react';

export type OpenPromptText = (anchor: HTMLElement, promptId: string) => void;

export const PromptTextContext = createContext<OpenPromptText | null>(null);

/** null outside a PromptTextProvider (e.g. the drag overlay). */
export const useOpenPromptText = () => useContext(PromptTextContext);
