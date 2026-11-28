// Written with Claude Code
import { Link, type LinkProps } from 'react-router-dom';
import { cn } from '@/lib/cn';

import { linkClasses } from './linkClasses';

/** In-app link: teal, underline on hover. Pass `external` for other sites. */
export function TextLink({ className, ...rest }: LinkProps) {
  return <Link className={cn(linkClasses, className)} {...rest} />;
}

export function ExternalLink({
  className,
  ...rest
}: React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  return <a target="_blank" rel="noreferrer" className={cn(linkClasses, className)} {...rest} />;
}
