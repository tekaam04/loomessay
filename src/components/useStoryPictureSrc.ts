// Written with Claude Code
// Turns a stories.picture_url (a path in the private story-pictures bucket)
// into something an <img> can show. A picture just uploaded in this tab shows
// from its local copy at once; others get a signed URL once and are cached.
import { useEffect } from 'react';
import { create } from 'zustand';
import { storyPictureUrl } from '@/lib/storage';

const SIGNED_FOR_SECONDS = 60 * 60 * 12;

const useSrcCache = create<{ srcs: Record<string, string> }>(() => ({ srcs: {} }));
const pending = new Set<string>();

/** Show a just-uploaded picture from its local copy (no network round trip). */
export function rememberPictureSrc(path: string, src: string) {
  useSrcCache.setState((s) => ({ srcs: { ...s.srcs, [path]: src } }));
}

const isDirect = (u: string) => /^(https?:|blob:|data:)/.test(u);

export function useStoryPictureSrc(pictureUrl: string | null | undefined): string | null {
  const cached = useSrcCache((s) => (pictureUrl ? s.srcs[pictureUrl] : undefined));
  const direct = pictureUrl && isDirect(pictureUrl) ? pictureUrl : null;

  useEffect(() => {
    if (!pictureUrl || direct || cached || pending.has(pictureUrl)) return;
    pending.add(pictureUrl);
    storyPictureUrl(pictureUrl, SIGNED_FOR_SECONDS)
      .then((src) => rememberPictureSrc(pictureUrl, src))
      .catch((e: unknown) => console.error('Loading a story picture failed', e))
      .finally(() => pending.delete(pictureUrl));
  }, [pictureUrl, direct, cached]);

  return direct ?? cached ?? null;
}
