import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { searchAPI } from '../services/api';
import { PoemCard } from '../components/PoemCard';
import { Error } from '../components/Error';
import { BackButton } from '../components/BackButton';
import { Icon } from '../components/Icon';
import { getErrorMessage } from '../utils/error';
import type { PoemWithAuthor, Profile } from '../types';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card } from '../components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '../components/ui/avatar';

export const Search = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [searchType, setSearchType] = useState<'all' | 'poems' | 'users'>('all');
  const [results, setResults] = useState<{
    poems?: PoemWithAuthor[];
    users?: Profile[];
  }>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const searchQuery = searchParams.get('q');
    if (searchQuery) {
      setQuery(searchQuery);
      performSearch(searchQuery);
    }
  }, [searchParams]);

  const performSearch = async (searchQuery: string) => {
    if (!searchQuery.trim()) {
      setResults({});
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const response = await searchAPI.search(searchQuery, searchType);
      setResults(response.results);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setSearchParams({ q: query });
    performSearch(query);
  };

  return (
    <div className="min-h-screen pb-4 bg-[#faf7f0]">
      {/* Header Section */}
      <div className="sticky top-16 z-40 bg-[#faf7f0]/95 backdrop-blur-sm pb-2 pt-2 transition-all">
        {/* Back Button */}
        <div className="px-4 mb-4">
          <BackButton />
        </div>

        {/* Title */}
        <div className="px-4 mb-4">
          <p className="text-sm md:text-base text-muted-foreground font-serif text-center">
            Discover poems and poets
          </p>
        </div>

        {/* Search Form */}
        <div className="px-4">
          <form onSubmit={handleSearch} className="space-y-3">
            {/* Search Input */}
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Icon name="search" className="h-4 w-4 md:h-5 md:w-5 text-gray-400" />
              </div>
              <Input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="pl-10 pr-3 py-5 md:py-6 text-sm md:text-base rounded-xl md:rounded-2xl border-2 border-black/5 bg-white/50 backdrop-blur-sm focus:border-black/20 focus:bg-white shadow-sm transition-all duration-300 w-full"
                placeholder="Search poems and poets..."
              />
            </div>

            {/* Search Button */}
            <Button
              type="submit"
              className="w-full py-5 md:py-6 rounded-xl md:rounded-2xl shadow-sm text-sm md:text-base font-medium"
              disabled={loading || !query.trim()}
            >
              {loading ? 'Searching...' : 'Search'}
            </Button>

            {/* Filter Tabs */}
            <div className="flex flex-wrap justify-center gap-2 pt-2">
              {[
                { id: 'all', label: 'All' },
                { id: 'poems', label: 'Poems' },
                { id: 'users', label: 'People' }
              ].map((type) => (
                <Button
                  key={type.id}
                  type="button"
                  variant={searchType === type.id ? 'default' : 'ghost'}
                  onClick={() => setSearchType(type.id as any)}
                  className={`rounded-full px-4 md:px-6 py-2 text-xs md:text-sm transition-all duration-300 ${searchType === type.id
                    ? 'shadow-md scale-105'
                    : 'text-muted-foreground hover:bg-black/5'
                    }`}
                >
                  {type.label}
                </Button>
              ))}
            </div>
          </form>
        </div>
      </div>

      {/* Results Section */}
      <div className="px-4 mt-4">

        {/* Error State */}
        {error && (
          <div className="max-w-2xl mx-auto mb-8">
            <Error message={error} onRetry={() => query && performSearch(query)} />
          </div>
        )}

        {/* Loading State Skeleton - subtle indicator if not using full skeleton */}
        {loading && (
          <div className="flex justify-center py-12">
            <div className="w-10 h-10 border-4 border-black/10 border-t-black rounded-full animate-spin"></div>
          </div>
        )}

        {/* Results */}
        {!loading && !error && query && (
          <div className="animate-fade-in-up space-y-12">

            {/* Poems Results */}
            {(searchType === 'all' || searchType === 'poems') && results.poems && results.poems.length > 0 && (
              <div className="space-y-6">
                <div className="flex items-center space-x-3 mb-6">
                  <h2 className="text-2xl font-bold font-serif text-black">Poems found</h2>
                  <div className="h-px flex-1 bg-black/10"></div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {results.poems.map((poem, index) => (
                    <div key={poem.id} style={{ animationDelay: `${index * 50}ms` }} className="animate-fade-in-up">
                      <PoemCard poem={poem} />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Users Results */}
            {(searchType === 'all' || searchType === 'users') && results.users && results.users.length > 0 && (
              <div className="space-y-6">
                <div className="flex items-center space-x-3 mb-6">
                  <h2 className="text-2xl font-bold font-serif text-black">People found</h2>
                  <div className="h-px flex-1 bg-black/10"></div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {results.users.map((user, index) => (
                    <Link
                      key={user.id}
                      to={`/profile/${user.username}`}
                      className="group"
                      style={{ animationDelay: `${index * 50}ms` }}
                    >
                      <Card className="p-6 h-full glass-card hover:bg-white/80 transition-all duration-300 hover:shadow-xl hover:-translate-y-1 border-none">
                        <div className="flex items-center space-x-4">
                          <Avatar className="w-16 h-16 border-2 border-white shadow-md">
                            <AvatarImage src={user.avatar_url || undefined} className="object-cover" />
                            <AvatarFallback className="bg-gray-100 text-gray-500 text-xl font-serif">
                              {user.username.slice(0, 2).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div className="space-y-1 min-w-0">
                            <h3 className="font-bold text-lg text-black font-serif truncate group-hover:text-primary transition-colors">
                              {user.full_name || user.username}
                            </h3>
                            <p className="text-sm text-muted-foreground truncate">@{user.username}</p>
                          </div>
                        </div>
                        {user.bio && (
                          <p className="mt-4 text-sm text-gray-600 line-clamp-2 font-serif leading-relaxed opacity-80 group-hover:opacity-100 transition-opacity">
                            "{user.bio}"
                          </p>
                        )}
                      </Card>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* No Results */}
            {(
              (searchType === 'all' && (!results.poems?.length && !results.users?.length)) ||
              (searchType === 'poems' && !results.poems?.length) ||
              (searchType === 'users' && !results.users?.length)
            ) && (
                <div className="text-center py-20 bg-gray-50/50 rounded-3xl border border-dashed border-gray-200">
                  <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Icon name="search" className="w-8 h-8 text-gray-400" />
                  </div>
                  <h3 className="text-xl font-serif font-semibold text-gray-900 mb-2">No results found</h3>
                  <p className="text-gray-500 font-serif max-w-md mx-auto">
                    We couldn't find anything matching "{query}". Try different keywords or check your spelling.
                  </p>
                </div>
              )}
          </div>
        )}

        {/* Initial State - Illustrated */}
        {!loading && !error && !query && (
          <div className="text-center py-20 opacity-50">
            <Icon name="search" className="w-24 h-24 text-gray-200 mx-auto mb-6" />
            <h3 className="text-xl font-serif font-semibold text-gray-400 mb-2">Start exploring</h3>
            <p className="text-gray-400 max-w-sm mx-auto">
              Find specific poems, or discover new authors to follow.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

