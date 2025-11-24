import { supabase } from './supabase';

const AVATAR_BUCKET = 'avatars';
const COVER_BUCKET = 'covers';

// Initialize buckets if they don't exist (run manually in Supabase dashboard)
// Or create buckets programmatically if needed

export const uploadAvatar = async (file: Express.Multer.File, userId: string): Promise<string> => {
  const fileExt = file.originalname.split('.').pop();
  const fileName = `${userId}-${Date.now()}.${fileExt}`;
  const filePath = `${fileName}`;

  const { data, error } = await supabase.storage
    .from(AVATAR_BUCKET)
    .upload(filePath, file.buffer, {
      contentType: file.mimetype,
      upsert: false,
    });

  if (error) {
    throw new Error(`Failed to upload avatar: ${error.message}`);
  }

  // Get public URL
  const { data: urlData } = supabase.storage.from(AVATAR_BUCKET).getPublicUrl(filePath);

  if (!urlData?.publicUrl) {
    throw new Error('Failed to get public URL');
  }

  return urlData.publicUrl;
};

export const uploadCover = async (file: Express.Multer.File, poemId: string): Promise<string> => {
  const fileExt = file.originalname.split('.').pop();
  const fileName = `${poemId}-${Date.now()}.${fileExt}`;
  const filePath = `${fileName}`;

  const { data, error } = await supabase.storage
    .from(COVER_BUCKET)
    .upload(filePath, file.buffer, {
      contentType: file.mimetype,
      upsert: false,
    });

  if (error) {
    throw new Error(`Failed to upload cover: ${error.message}`);
  }

  // Get public URL
  const { data: urlData } = supabase.storage.from(COVER_BUCKET).getPublicUrl(filePath);

  if (!urlData?.publicUrl) {
    throw new Error('Failed to get public URL');
  }

  return urlData.publicUrl;
};

export const deleteAvatar = async (url: string): Promise<void> => {
  // Extract file path from URL
  const urlParts = url.split('/');
  const fileName = urlParts[urlParts.length - 1];

  const { error } = await supabase.storage.from(AVATAR_BUCKET).remove([fileName]);

  if (error) {
    console.error('Failed to delete avatar:', error);
    // Don't throw, just log (optional cleanup)
  }
};

export const deleteCover = async (url: string): Promise<void> => {
  // Extract file path from URL
  const urlParts = url.split('/');
  const fileName = urlParts[urlParts.length - 1];

  const { error } = await supabase.storage.from(COVER_BUCKET).remove([fileName]);

  if (error) {
    console.error('Failed to delete cover:', error);
    // Don't throw, just log (optional cleanup)
  }
};

