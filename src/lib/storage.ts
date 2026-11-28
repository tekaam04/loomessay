// Written with Claude Code
// Uploaded story pictures (BUILD_GUIDE section 13) in the private
// `story-pictures` bucket. Each user may only read and write their own folder
// (<user id>/...), enforced by storage policies in supabase/migrations.
// stories.picture_url stores the object path; show it through a signed URL.
import { supabase } from './supabase';

export const STORY_PICTURES_BUCKET = 'story-pictures';

/** Uploads an image to <userId>/<random>.<ext> and returns its path. */
export async function uploadStoryPicture(userId: string, file: File): Promise<string> {
  const ext = (file.name.split('.').pop() || 'png').toLowerCase();
  const path = `${userId}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage
    .from(STORY_PICTURES_BUCKET)
    .upload(path, file, { contentType: file.type, upsert: false });
  if (error) throw error;
  return path;
}

/** A short-lived URL for showing an uploaded picture. */
export async function storyPictureUrl(path: string, expiresInSeconds = 3600): Promise<string> {
  const { data, error } = await supabase.storage
    .from(STORY_PICTURES_BUCKET)
    .createSignedUrl(path, expiresInSeconds);
  if (error) throw error;
  return data.signedUrl;
}

export async function deleteStoryPicture(path: string): Promise<void> {
  const { error } = await supabase.storage.from(STORY_PICTURES_BUCKET).remove([path]);
  if (error) throw error;
}
