import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { poemsAPI, analyticsAPI } from '../services/api';
import { AnalyticsChart } from '../components/AnalyticsChart';
import { Loading } from '../components/Loading';
import { Error } from '../components/Error';
import { BackButton } from '../components/BackButton';
import { Icon } from '../components/Icon';
import { getErrorMessage } from '../utils/error';
import { Link } from 'react-router-dom';
import type { PoemWithAuthor, AnalyticsData } from '../types';

export const Analytics = () => {
  const { user } = useAuth();
  const [poems, setPoems] = useState<PoemWithAuthor[]>([]);
  const [selectedPoem, setSelectedPoem] = useState<PoemWithAuthor | null>(null);
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingAnalytics, setLoadingAnalytics] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      loadMyPoems();
    }
  }, [user]);

  useEffect(() => {
    if (selectedPoem) {
      loadAnalytics(selectedPoem.id);
    }
  }, [selectedPoem]);

  const loadMyPoems = async () => {
    if (!user) return;
    
    setLoading(true);
    setError(null);
    try {
      const response = await poemsAPI.getAll({
        limit: 100,
        author_id: user.id,
      });
      setPoems(response.poems);
      if (response.poems.length > 0) {
        setSelectedPoem(response.poems[0]);
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const loadAnalytics = async (poemId: string) => {
    setLoadingAnalytics(true);
    try {
      const response = await analyticsAPI.getPoemAnalytics(poemId, 30);
      setAnalytics(response);
    } catch (err) {
      console.error('Failed to load analytics:', err);
    } finally {
      setLoadingAnalytics(false);
    }
  };

  if (loading) {
    return <Loading />;
  }

  if (error) {
    return (
      <div className="pt-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <Error message={error} onRetry={loadMyPoems} />
      </div>
    );
  }

  if (poems.length === 0) {
    return (
      <div className="pt-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto pb-12">
        <div className="mb-6">
          <BackButton />
        </div>
        <div className="text-center py-12">
          <Icon name="analytics" className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No poems yet</h3>
          <p className="text-gray-600 mb-4">Create your first poem to see analytics</p>
          <Link to="/upload" className="btn-primary inline-flex items-center space-x-2">
            <Icon name="add" className="w-4 h-4" />
            <span>Create Poem</span>
          </Link>
        </div>
      </div>
    );
  }

  // Calculate totals across all poems
  const totalStats = poems.reduce(
    (acc, poem) => ({
      views: acc.views + (poem.views_count || 0),
      likes: acc.likes + (poem.likes_count || 0),
      comments: acc.comments + (poem.comments_count || 0),
    }),
    { views: 0, likes: 0, comments: 0 }
  );

  return (
    <div className="pt-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto pb-12">
      {/* Back Button */}
      <div className="mb-6">
        <BackButton />
      </div>

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-black mb-2">Analytics</h1>
        <p className="text-gray-600">Track your poetry performance</p>
      </div>

      {/* Overall Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="card p-6 text-center">
          <p className="text-3xl font-bold text-black mb-2">{poems.length}</p>
          <p className="text-sm text-gray-500">Total Poems</p>
        </div>
        <div className="card p-6 text-center">
          <p className="text-3xl font-bold text-black mb-2">{totalStats.views}</p>
          <p className="text-sm text-gray-500">Total Views</p>
        </div>
        <div className="card p-6 text-center">
          <p className="text-3xl font-bold text-black mb-2">{totalStats.likes}</p>
          <p className="text-sm text-gray-500">Total Likes</p>
        </div>
        <div className="card p-6 text-center">
          <p className="text-3xl font-bold text-black mb-2">{totalStats.comments}</p>
          <p className="text-sm text-gray-500">Total Comments</p>
        </div>
      </div>

      {/* Poem Selector */}
      <div className="card p-6 mb-8">
        <label htmlFor="poem-select" className="block text-sm font-medium text-gray-700 mb-2">
          Select Poem
        </label>
        <select
          id="poem-select"
          value={selectedPoem?.id || ''}
          onChange={(e) => {
            const poem = poems.find((p) => p.id === e.target.value);
            setSelectedPoem(poem || null);
          }}
          className="input-field"
        >
          {poems.map((poem) => (
            <option key={poem.id} value={poem.id}>
              {poem.title}
            </option>
          ))}
        </select>
      </div>

      {/* Analytics Chart */}
      {selectedPoem && (
        <div>
          {loadingAnalytics ? (
            <div className="card p-12 text-center">
              <div className="w-12 h-12 border-4 border-gray-200 border-t-black rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-gray-500">Loading analytics...</p>
            </div>
          ) : analytics ? (
            <AnalyticsChart data={analytics} />
          ) : (
            <div className="card p-12 text-center">
              <p className="text-gray-500">No analytics data available yet</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

