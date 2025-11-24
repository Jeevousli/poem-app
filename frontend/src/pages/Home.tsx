import { useEffect, useState } from 'react';
import { poemsAPI } from '../services/api';
import { PoemCard } from '../components/PoemCard';
import { LoadingSkeleton } from '../components/Loading';
import { Error } from '../components/Error';
import { Icon } from '../components/Icon';
import { getErrorMessage } from '../utils/error';
import type { PoemWithAuthor } from '../types';

export const Home = () => {
  const [poems, setPoems] = useState<PoemWithAuthor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadPoems();
  }, []);

  const loadPoems = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await poemsAPI.getAll({
        limit: 20,
        is_published: true,
        order_by: 'created_at',
        order: 'desc',
      });
      setPoems(response.poems);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="pt-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-black mb-8">Latest Poems</h1>
        <LoadingSkeleton />
      </div>
    );
  }

  if (error) {
    return (
      <div className="pt-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <Error message={error} onRetry={loadPoems} />
      </div>
    );
  }

  return (
    <div className="pt-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto pb-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-black mb-2">Latest Poems</h1>
        <p className="text-gray-600">Discover beautiful poetry from our community</p>
      </div>

        {poems.length === 0 ? (
          <div className="text-center py-12">
            <Icon name="libraryBooks" className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No poems yet</h3>
            <p className="text-gray-600">Be the first to share your poetry!</p>
          </div>
        ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {poems.map((poem) => (
            <PoemCard key={poem.id} poem={poem} />
          ))}
        </div>
      )}
    </div>
  );
};

