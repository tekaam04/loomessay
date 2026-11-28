// Written with Claude Code
// Every icon the app uses, in one place, so /styles can show them all.
// Most come from the Figma component library; the few Figma doesn't have
// yet come from lucide-react (marked source: 'lucide').
import {
  ClipboardPaste,
  ExternalLink,
  Eye,
  Search,
  Undo2,
  Upload,
  type LucideIcon,
} from 'lucide-react';
import {
  IconAlertCircle,
  IconBack,
  IconCheck,
  IconCheckCircle,
  IconChevronDown,
  IconChevronRight,
  IconClock,
  IconClose,
  IconDragHandle,
  IconEssays,
  IconHome,
  IconInfo,
  IconMap,
  IconMore,
  IconPlus,
  IconPrompts,
  IconSchools,
  IconStories,
  type IconComponent,
} from './Icon';

export const icons: {
  name: string;
  icon: IconComponent | LucideIcon;
  use: string;
  source: 'figma' | 'lucide';
}[] = [
  { name: 'Home', icon: IconHome, use: 'Home tab', source: 'figma' },
  { name: 'Essays', icon: IconEssays, use: 'Essays tab', source: 'figma' },
  { name: 'Schools', icon: IconSchools, use: 'Schools tab', source: 'figma' },
  { name: 'Map', icon: IconMap, use: 'Stories by school tab', source: 'figma' },
  { name: 'Prompts', icon: IconPrompts, use: 'Edit setup', source: 'figma' },
  { name: 'Stories', icon: IconStories, use: 'Stories list', source: 'figma' },
  { name: 'More', icon: IconMore, use: '⋮ Move menu on cards', source: 'figma' },
  { name: 'Check', icon: IconCheck, use: 'Done step, selected tag', source: 'figma' },
  { name: 'Check circle', icon: IconCheckCircle, use: 'Fits chip', source: 'figma' },
  { name: 'Clock', icon: IconClock, use: 'Room for N chip, deadlines', source: 'figma' },
  {
    name: 'Alert circle',
    icon: IconAlertCircle,
    use: 'Cut N chip, same story twice',
    source: 'figma',
  },
  { name: 'Info', icon: IconInfo, use: 'Tips', source: 'figma' },
  { name: 'Plus', icon: IconPlus, use: '+ New group, + Add a story', source: 'figma' },
  { name: 'Close', icon: IconClose, use: 'Dialogs and panels', source: 'figma' },
  { name: 'Back', icon: IconBack, use: '← Back to Home, ← All essays', source: 'figma' },
  {
    name: 'Chevron right',
    icon: IconChevronRight,
    use: 'Profile button, list rows',
    source: 'figma',
  },
  { name: 'Chevron down', icon: IconChevronDown, use: '+ N more schools, menus', source: 'figma' },
  { name: 'Drag handle', icon: IconDragHandle, use: 'Prompt cards', source: 'figma' },
  { name: 'Search', icon: Search, use: 'School search', source: 'lucide' },
  { name: 'Upload', icon: Upload, use: 'Upload a story picture', source: 'lucide' },
  { name: 'Open externally', icon: ExternalLink, use: 'Open in Google Docs', source: 'lucide' },
  { name: 'Paste', icon: ClipboardPaste, use: 'Paste from Google Docs', source: 'lucide' },
  { name: 'Undo', icon: Undo2, use: 'Undo (keyboard hint)', source: 'lucide' },
  { name: 'View as', icon: Eye, use: 'School view', source: 'lucide' },
];
