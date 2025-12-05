import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { poemsAPI } from "../services/api";
import { uploadAPI } from "../services/upload";
import { PoemEditor } from "../components/PoemEditor";
import { Loading } from "../components/Loading";
import { Error } from "../components/Error";
import { BackButton } from "../components/BackButton";
import { getErrorMessage } from "../utils/error";
import type { PoemWithAuthor } from "../types";

export const EditPoem = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [poem, setPoem] = useState<PoemWithAuthor | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      loadPoem();
    }
  }, [id]);

  const loadPoem = async () => {
    if (!id) return;

    setLoading(true);
    setError(null);
    try {
      const response = await poemsAPI.getById(id);
      setPoem(response.poem);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (data: {
    title: string;
    content: string;
    cover_url?: string | null;
    is_published: boolean;
  }) => {
    if (!id) throw new globalThis.Error("Poem ID is required");

    try {
      const response = await poemsAPI.update(id, data);
      navigate(`/poem/${response.poem.id}`);
    } catch (err) {
      throw err;
    }
  };

  const handleCoverUpload = async (
    poemId: string,
    file: File
  ): Promise<string> => {
    const response = await uploadAPI.uploadCover(poemId, file);
    return response.cover_url;
  };

  if (loading) {
    return <div className="pt-20"><Loading /></div>;
  }

  if (error || !poem) {
    return (
      <div className="pt-20 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
        <Error message={error || "Poem not found"} onRetry={loadPoem} />
      </div>
    );
  }

  return (
    <div className="pt-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto pb-12 relative">
      {/* Back Button */}
      <div className="absolute top-8 left-4 md:left-8">
        <BackButton />
      </div>

      <div className="mb-12 text-center space-y-2">
        <h1 className="text-4xl md:text-5xl font-serif font-bold text-black tracking-tight">Edit / Revise</h1>
        <p className="text-lg text-muted-foreground font-serif">Refine your masterpiece</p>
      </div>

      <div className="animate-fade-in-up">
        <PoemEditor
          poem={poem}
          onSubmit={handleSubmit}
          onCancel={() => navigate(`/poem/${poem.id}`)}
          onCoverUpload={handleCoverUpload}
        />
      </div>
    </div>
  );
};
