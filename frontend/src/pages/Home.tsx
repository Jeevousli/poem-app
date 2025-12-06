import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { poemsAPI } from '../services/api';
import { PoemCard } from '../components/PoemCard';
import { LoadingSkeleton } from '../components/Loading';
import { Error } from '../components/Error';
import { getErrorMessage } from '../utils/error';
import type { PoemWithAuthor } from '../types';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { FloatingPoemsScene } from '../components/FloatingPoemsScene';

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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        <LoadingSkeleton />
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        <Error message={error} onRetry={loadPoems} />
      </div>
    );
  }

  const featuredPoem = poems[0];
  const recentPoems = poems.slice(1);

  return (
    <div className="py-6 md:py-12 space-y-12 md:space-y-20">
      
      {/* Hero Section */}
      <section className="relative grid items-center gap-8 md:gap-12 rounded-[32px] glass-panel p-6 md:p-12 overflow-hidden transition-all duration-700 md:grid-cols-2">
        <div className="space-y-6 relative z-10 order-2 md:order-1 text-center md:text-left">
          <Badge variant="outline" className="bg-black/5 border-black/10 text-black/60 font-serif tracking-widest px-4 py-1">
            WELCOME TO THE ATELIER
          </Badge>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-serif leading-[1.1] text-black tracking-tight">
            Sculpt your verses into living memories.
          </h1>
          <p className="text-lg text-black/70 font-serif max-w-lg mx-auto md:mx-0 leading-relaxed">
            Join a community where words float in 3D space. Share your masterpiece, discover hidden gems, and watch your poetry come alive.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start pt-2">
            <Link to="/upload" className="w-full sm:w-auto">
              <Button size="lg" className="w-full sm:w-auto rounded-full px-8 py-6 text-base bg-black hover:bg-black/90 text-white shadow-lg hover:scale-105 transition-all">
                Start Writing
              </Button>
            </Link>
            <Link to="/search" className="w-full sm:w-auto">
              <Button size="lg" variant="ghost" className="w-full sm:w-auto rounded-full px-8 py-6 text-base border border-black/10 hover:bg-black/5">
                Explore Gallery
              </Button>
            </Link>
          </div>
        </div>

        <div className="relative order-1 md:order-2 min-h-[300px] md:min-h-[400px] w-full flex items-center justify-center">
           {/* 3D Scene Container */}
           <div className="absolute inset-0 w-full h-full">
             <FloatingPoemsScene />
           </div>
           {/* Floating Label */}
           <div className="absolute -bottom-2 md:bottom-6 right-2 md:right-6 glass-card px-4 py-2 rounded-2xl flex items-center gap-2 text-xs font-medium text-black/80 animate-fade-in">
             <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
             Live 3D Environment
           </div>
        </div>
      </section>
      
      {/* Featured Poem Section */}
      {featuredPoem && (
        <section className="animate-fade-in relative z-10">
          <div className="text-center mb-8">
            <Badge variant="outline" className="mb-4 bg-white/30 backdrop-blur-sm border-black/10 text-xs px-3 py-1 uppercase tracking-widest text-black/60">
              Featured Piece
            </Badge>
          </div>
          <div className="glass-panel rounded-3xl overflow-hidden p-1 shadow-2xl transition-all hover:scale-[1.01] duration-700">
            <div className="bg-white/40 rounded-[20px] p-8 md:p-12 lg:p-16 flex flex-col md:flex-row gap-8 md:gap-16 items-center">
              {featuredPoem.cover_url && (
                <div className="w-full md:w-1/2 lg:w-5/12 aspect-[4/5] md:aspect-[3/4] relative rounded-lg overflow-hidden shadow-lg group">
                  <img
                    src={featuredPoem.cover_url}
                    alt={featuredPoem.title}
                    className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors duration-500" />
                </div>
              )}
              <div className={`flex-1 text-center md:text-left ${!featuredPoem.cover_url ? 'w-full md:w-3/4 mx-auto' : ''}`}>
                <h2 className="text-4xl md:text-6xl lg:text-7xl font-serif font-black text-black leading-tight mb-6">
                  {featuredPoem.title}
                </h2>
                <div className="flex items-center justify-center md:justify-start gap-3 mb-8 text-black/70">
                  <div className="w-8 h-[1px] bg-black/30" />
                  <p className="text-sm font-medium tracking-wide uppercase">{featuredPoem.author.full_name || featuredPoem.author.username}</p>
                </div>
                <p className="text-xl md:text-2xl text-black/80 font-serif leading-relaxed line-clamp-4 md:line-clamp-6 mb-10 opacity-90 mx-auto md:mx-0 max-w-2xl">
                  {featuredPoem.content}
                </p>
                <Link to={`/poem/${featuredPoem.id}`} className="inline-block bg-black text-white px-8 py-3 rounded-full font-sans text-sm font-medium tracking-wider hover:bg-black/80 transition-all duration-300 shadow-lg hover:shadow-xl hover:-translate-y-1">
                  Read Full Poem
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Latest Poems Grid */}
      <section className="space-y-10">
        <div className="flex items-end justify-between border-b border-black/5 pb-4">
          <h3 className="text-3xl font-serif font-bold text-black/90">Curated Collection</h3>
          <span className="text-sm text-black/50 font-medium mb-1">{recentPoems.length} works</span>
        </div>

        {recentPoems.length === 0 ? (
          <div className="text-center py-20 bg-white/20 backdrop-blur-sm rounded-xl border border-white/10">
            <p className="text-gray-500 font-serif italic text-lg opacity-60">Explore more poetry soon...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pb-12">
            {recentPoems.map((poem, index) => (
              <div key={poem.id} className="animate-fade-in" style={{ animationDelay: `${index * 100}ms` }}>
                <PoemCard poem={poem} />
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

