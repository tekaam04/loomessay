// Written with Claude Code
// Icons from the Figma component library (src/assets/icons, exported from
// "Component library v3"). Drawn with a CSS mask so they take the text color.
import type { CSSProperties } from 'react';
import { cn } from '@/lib/cn';
import alertCircle from '@/assets/icons/alert-circle.svg';
import back from '@/assets/icons/back.svg';
import check from '@/assets/icons/check.svg';
import checkCircle from '@/assets/icons/check-circle.svg';
import chevronDown from '@/assets/icons/chevron-down.svg';
import chevronRight from '@/assets/icons/chevron-right.svg';
import clock from '@/assets/icons/clock.svg';
import close from '@/assets/icons/close.svg';
import dragHandle from '@/assets/icons/drag-handle.svg';
import essays from '@/assets/icons/essays.svg';
import home from '@/assets/icons/home.svg';
import info from '@/assets/icons/info.svg';
import map from '@/assets/icons/map.svg';
import more from '@/assets/icons/more.svg';
import plus from '@/assets/icons/plus.svg';
import prompts from '@/assets/icons/prompts.svg';
import schools from '@/assets/icons/schools.svg';
import stories from '@/assets/icons/stories.svg';

/** Same props as a lucide icon, so either can be passed where an icon is expected. */
export interface IconProps {
  size?: number;
  className?: string;
  'aria-hidden'?: boolean | 'true' | 'false';
}
export type IconComponent = (props: IconProps) => React.JSX.Element;

/** `ratio` = box width / height; `inset` = mask size inside the box (Figma group insets). */
function maskIcon(url: string, name: string, ratio = 1, inset = 'contain'): IconComponent {
  const Component = ({ size = 20, className }: IconProps) => {
    const style: CSSProperties = {
      width: size * ratio,
      height: size,
      maskImage: `url("${url}")`,
      WebkitMaskImage: `url("${url}")`,
      maskSize: inset,
      WebkitMaskSize: inset,
      maskRepeat: 'no-repeat',
      WebkitMaskRepeat: 'no-repeat',
      maskPosition: 'center',
      WebkitMaskPosition: 'center',
    };
    return (
      <span
        aria-hidden="true"
        data-icon={name}
        className={cn('inline-block shrink-0 bg-current', className)}
        style={style}
      />
    );
  };
  Component.displayName = `Icon(${name})`;
  return Component;
}

export const IconHome = maskIcon(home, 'home');
export const IconPrompts = maskIcon(prompts, 'prompts');
export const IconSchools = maskIcon(schools, 'schools');
export const IconStories = maskIcon(stories, 'stories');
export const IconMap = maskIcon(map, 'map');
export const IconEssays = maskIcon(essays, 'essays');
export const IconDragHandle = maskIcon(dragHandle, 'drag-handle', 12 / 16, '75% 81.25%');
export const IconChevronRight = maskIcon(chevronRight, 'chevron-right');
export const IconChevronDown = maskIcon(chevronDown, 'chevron-down');
export const IconCheckCircle = maskIcon(checkCircle, 'check-circle');
export const IconAlertCircle = maskIcon(alertCircle, 'alert-circle');
export const IconInfo = maskIcon(info, 'info');
export const IconBack = maskIcon(back, 'back');
export const IconMore = maskIcon(more, 'more');
export const IconCheck = maskIcon(check, 'check');
export const IconPlus = maskIcon(plus, 'plus');
export const IconClose = maskIcon(close, 'close');
export const IconClock = maskIcon(clock, 'clock');
