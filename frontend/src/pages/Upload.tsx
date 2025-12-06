import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { poemsAPI } from '../services/api';
import { uploadAPI } from '../services/upload';
import { PoemEditor } from '../components/PoemEditor';
import { BackButton } from '../components/BackButton';

export const Upload = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [createdPoemId, setCreatedPoemId] = useState<string | null>(null);

  const handleSubmit = async (data: {
    title: string;
    content: string;
    cover_url?: string | null;
    is_published: boolean;
    cover_file?: File;
  }) => {
    setIsLoading(true);
    try {
      // 1. Create Poem first
      const response = await poemsAPI.create({
        title: data.title,
        content: data.content,
        // cover_url is optional/null initially, will be updated after upload
        cover_url: null,
        is_published: data.is_published,
      });

      const newPoemId = response.poem.id;
      setCreatedPoemId(newPoemId);

      // 2. Upload Cover if file exists
      if (data.cover_file) {
        await uploadAPI.uploadCover(newPoemId, data.cover_file);
      }

      // Navigate to poem detail page
      navigate(`/poem/${newPoemId}`);
    } catch (error) {
      // Handle error (maybe show toast or alert)
      console.error("Failed to create poem:", error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const handleCoverUpload = async (poemId: string, file: File): Promise<string> => {
    const response = await uploadAPI.uploadCover(poemId, file);
    return response.cover_url;
  };

  return (
    <div className="pt-20 pb-12 container max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative">
      
      <div className="mb-8">
        <BackButton />
      </div>

      <div className="mb-10 text-center space-y-3">
        <h1 className="text-4xl md:text-5xl font-serif font-black text-black tracking-tight">Compose</h1>
        <p className="text-lg text-muted-foreground font-serif italic">Share your soul with the world</p>
      </div>

      <div className="animate-scale-in glass-panel rounded-[32px] p-6 md:p-10 shadow-2xl">
        <PoemEditor
          onSubmit={handleSubmit}
          isLoading={isLoading}
          onCoverUpload={createdPoemId ? handleCoverUpload : undefined}
          poem={createdPoemId ? { id: createdPoemId } as any : undefined}
        />
      </div>
    </div>
  );
};
