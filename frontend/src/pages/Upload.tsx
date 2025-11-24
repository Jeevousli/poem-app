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
  }) => {
    setIsLoading(true);
    try {
      const response = await poemsAPI.create(data);
      setCreatedPoemId(response.poem.id);
      
      // Navigate to poem detail page
      navigate(`/poem/${response.poem.id}`);
    } catch (error) {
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
    <div className="pt-20 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto pb-12">
      {/* Back Button */}
      <div className="mb-6">
        <BackButton />
      </div>

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-black mb-2">Create New Poem</h1>
        <p className="text-gray-600">Share your poetry with the community</p>
      </div>

      <div className="card p-8">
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
