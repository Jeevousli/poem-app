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
import { Card, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Separator } from '../components/ui/separator';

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

  if (loading) return <div className="pt-20"><Loading /></div>;
  if (error) return <div className="pt-20 px-8"><Error message={error} onRetry={loadMyPoems} /></div>;

  if (poems.length === 0) {
    return (
      <div className="pt-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto pb-12 relative min-h-screen">
        <div className="absolute top-8 left-4 md:left-8">
          <BackButton />
        </div>
        <div className="text-center py-24 flex flex-col items-center justify-center h-[60vh] animate-fade-in-up">
          <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mb-6 shadow-inner">
            <Icon name="analytics" className="w-10 h-10 text-gray-300" />
          </div>
          <h3 className="text-2xl font-serif font-bold text-black mb-3">No stats available</h3>
          <p className="text-gray-500 font-serif mb-8 max-w-md">
            Once you create poetry, we'll track its performance here. Share your first masterpiece to verify your impact.
          </p>
          <Button asChild size="lg" className="rounded-full shadow-lg">
            <Link to="/upload" className="gap-2">
              <Icon name="add" className="w-5 h-5" />
              <span>Create Poem</span>
            </Link>
          </Button>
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
    <div className="pt-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto pb-12 relative min-h-screen">
      {/* Back Button */}
      <div className="absolute top-8 left-4 md:left-8">
        <BackButton />
      </div>

      <div className="mb-12 space-y-2">
        <h1 className="text-4xl md:text-5xl font-serif font-bold text-black tracking-tight">Analytics</h1>
        <p className="text-lg text-muted-foreground font-serif">Insights into your creative reach</p>
      </div>

      {/* Overall Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-12 animate-fade-in-up">
        <StatsCard
          label="Total Poems"
          value={poems.length}
          icon="libraryBooks"
          delay={0}
        />
        <StatsCard
          label="Total Views"
          value={totalStats.views}
          icon="visibility"
          delay={100}
        />
        <StatsCard
          label="Total Likes"
          value={totalStats.likes}
          icon="favorite"
          delay={200}
        />
        <StatsCard
          label="Total Comments"
          value={totalStats.comments}
          icon="comment"
          delay={300}
        />
      </div>

      <Separator className="mb-12 opacity-50" />

      {/* Deep Dive Section */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar / Selector */}
        <div className="lg:col-span-1 space-y-4">
          <h3 className="font-serif font-bold text-lg px-2">Select Poem</h3>
          <div className="space-y-2 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
            {poems.map((poem) => (
              <button
                key={poem.id}
                onClick={() => setSelectedPoem(poem)}
                className={`w-full text-left p-4 rounded-xl transition-all duration-200 border-2 font-serif text-sm
                            ${selectedPoem?.id === poem.id
                    ? 'bg-black text-white border-black shadow-lg scale-[1.02]'
                    : 'bg-white border-transparent hover:bg-gray-100 hover:border-gray-200 text-gray-600'
                  }`}
              >
                <p className="font-bold truncate">{poem.title}</p>
                <div className="flex items-center justify-between mt-2 text-xs opacity-80">
                  <span>{new Date(poem.created_at).toLocaleDateString()}</span>
                  <span>{poem.views_count || 0} views</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Main Chart Area */}
        <div className="lg:col-span-3">
          {selectedPoem && (
            <div className="bg-white/50 backdrop-blur-md rounded-3xl border border-white/40 shadow-xl p-6 md:p-8 animate-fade-in">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className="text-2xl font-serif font-bold text-black">{selectedPoem.title}</h2>
                  <p className="text-sm text-gray-500 font-serif mt-1">Last 30 Days Performance</p>
                </div>
                <Button asChild variant="outline" size="sm" className="hidden md:flex">
                  <Link to={`/poem/${selectedPoem.id}`}>View Poem</Link>
                </Button>
              </div>

              {loadingAnalytics ? (
                <div className="h-[400px] flex flex-col items-center justify-center space-y-4">
                  <div className="w-12 h-12 border-4 border-black/10 border-t-black rounded-full animate-spin"></div>
                  <p className="text-sm font-serif text-gray-400">Crunching numbers...</p>
                </div>
              ) : analytics ? (
                <AnalyticsChart data={analytics} />
              ) : (
                <div className="h-[400px] flex items-center justify-center text-gray-400 font-serif">
                  No data available for this timeframe.
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Helper Component for Stats Cards
const StatsCard = ({ label, value, icon, delay }: { label: string, value: number, icon: string, delay: number }) => (
  <Card className="border-none shadow-lg glass-card hover:-translate-y-1 transition-transform duration-300" style={{ animationDelay: `${delay}ms` }}>
    <CardContent className="p-6 flex flex-col items-center justify-center text-center h-full space-y-2">
      <div className="w-10 h-10 rounded-full bg-black/5 flex items-center justify-center mb-1">
        <Icon name={icon} className="w-5 h-5 text-gray-600" />
      </div>
      <span className="text-3xl font-bold font-serif text-black tracking-tight">{value.toLocaleString()}</span>
      <span className="text-xs font-medium text-muted-foreground uppercase tracking-widest">{label}</span>
    </CardContent>
  </Card>
);

