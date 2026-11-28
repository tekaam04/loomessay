// Written with Claude Code
import type { GroupColorKey } from '@/styles/tokens';
import { groupClasses } from './groupStyles';

export function GroupDot({ colorKey }: { colorKey: GroupColorKey }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-block size-2.5 shrink-0 rounded-full ${groupClasses[colorKey].dot}`}
    />
  );
}
