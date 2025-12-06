import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { searchAPI } from '../services/api';
import { PoemCard } from '../components/PoemCard';
import { Error } from '../components/Error';
import { BackButton } from '../components/BackButton';
import { Icon } from '../components/Icon';
import { getErrorMessage } from '../utils/error';
import type { PoemWithAuthor, Profile } from '../types';
import { Input } from '../components/ui/input';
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
    <div className="min-h-screen pb-4">
      {/* Header Section */}
      <div className="sticky top-0 z-40 bg-[#faf7f1]/90 backdrop-blur-md pb-4 pt-4 transition-all shadow-sm border-b border-black/5">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <div className="flex items-center gap-4 mb-4">
             <BackButton />
             <h1 className="text-xl font-serif font-bold">Search</h1>
          </div>

          {/* Search Form */}
          <form onSubmit={handleSearch} className="space-y-3">
            {/* Search Input */}
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Icon name="search" className="h-5 w-5 text-gray-400 group-focus-within:text-black transition-colors duration-300" />
              </div>
              <Input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="glass-input pl-12 pr-4 py-6 text-base md:text-lg rounded-2xl w-full"
                placeholder="Search poems and poets..."
              />
            </div>

            {/* Filter Tabs */}
            <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
              {[
                { id: 'all', label: 'All Results' },
                { id: 'poems', label: 'Poems' },
                { id: 'users', label: 'People' }
              ].map((type) => (
                <button
                  key={type.id}
                  type="button"
                  onClick={() => setSearchType(type.id as any)}
                  className={`
                    px-5 py-2 rounded-full text-sm font-medium transition-all duration-300 border
                    ${searchType === type.id
                      ? 'bg-black text-white border-black shadow-lg transform scale-105'
                      : 'bg-transparent text-gray-500 border-transparent hover:bg-black/5 hover:text-black'
                    }
                  `}
                >
                  {type.label}
                </button>
              ))}
            </div>
          </form>
        </div>
      </div>

      {/* Results Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">

        {/* Error State */}
        {error && (
          <div className="max-w-2xl mx-auto mb-8">
            <Error message={error} onRetry={() => query && performSearch(query)} />
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-12 h-12 border-4 border-black/10 border-t-black rounded-full animate-spin mb-4"></div>
            <p className="text-sm text-gray-500 font-serif animate-pulse">Searching the archives...</p>
          </div>
        )}

        {/* Results */}
        {!loading && !error && query && (
          <div className="animate-fade-in-up space-y-12 pb-20">

            {/* Users Results */}
            {(searchType === 'all' || searchType === 'users') && results.users && results.users.length > 0 && (
              <div className="space-y-6">
                <div className="flex items-center space-x-3 mb-2">
                  <h2 className="text-2xl font-bold font-serif text-black">People</h2>
                  <span className="text-sm text-gray-500 bg-black/5 px-2 py-0.5 rounded-full">{results.users.length}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {results.users.map((user, index) => (
                    <Link
                      key={user.id}
                      to={`/profile/${user.username}`}
                      className="group block h-full"
                      style={{ animationDelay: `${index * 50}ms` }}
                    >
                      <div className="glass-card rounded-2xl p-5 h-full hover:bg-white/70 transition-all duration-300 relative overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-br from-transparent to-black/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                        <div className="relative flex items-start space-x-4">
                          <Avatar className="w-14 h-14 border-2 border-white shadow-md ring-1 ring-black/5">
                            <AvatarImage src={user.avatar_url || undefined} className="object-cover" />
                            <AvatarFallback className="bg-gradient-to-br from-gray-100 to-gray-200 text-gray-600 font-serif text-lg">
                              {user.username.slice(0, 2).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1 min-w-0 pt-1">
                            <h3 className="font-bold text-lg text-black font-serif truncate group-hover:underline decoration-1 underline-offset-4">
                              {user.full_name || user.username}
                            </h3>
                            <p className="text-sm text-muted-foreground truncate">@{user.username}</p>
                          </div>
                        </div>
                        {user.bio && (
                          <p className="mt-4 text-sm text-gray-600 line-clamp-2 font-serif leading-relaxed opacity-80 group-hover:opacity-100">
                            "{user.bio}"
                          </p>
                        )}
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Poems Results */}
            {(searchType === 'all' || searchType === 'poems') && results.poems && results.poems.length > 0 && (
              <div className="space-y-6">
                 <div className="flex items-center space-x-3 mb-2">
                  <h2 className="text-2xl font-bold font-serif text-black">Poems</h2>
                  <span className="text-sm text-gray-500 bg-black/5 px-2 py-0.5 rounded-full">{results.poems.length}</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {results.poems.map((poem, index) => (
                    <div key={poem.id} style={{ animationDelay: `${index * 50 + 100}ms` }} className="animate-fade-in-up">
                      <PoemCard poem={poem} />
                    </div>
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
                <div className="text-center py-24 glass-panel rounded-3xl mx-auto max-w-md">
                  <div className="w-20 h-20 bg-black/5 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Icon name="search" className="w-8 h-8 text-black/40" />
                  </div>
                  <h3 className="text-xl font-serif font-semibold text-black mb-2">No results found</h3>
                  <p className="text-gray-500 font-serif px-6">
                    We couldn't find anything matching "{query}".
                  </p>
                </div>
              )}
          </div>
        )}

        {/* Initial State */}
        {!loading && !error && !query && (
          <div className="flex flex-col items-center justify-center py-24 opacity-40 hover:opacity-60 transition-opacity">
            <Icon name="libraryBooks" className="w-24 h-24 text-black mb-6" />
            <h3 className="text-2xl font-serif font-semibold text-black mb-2">Start exploring</h3>
            <p className="text-black/60 font-serif text-center max-w-sm">
              Search for titles, verses, or find your favorite poets.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

