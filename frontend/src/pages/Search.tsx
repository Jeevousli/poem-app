import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { searchAPI } from '../services/api';
import { PoemCard } from '../components/PoemCard';
import { LoadingSkeleton } from '../components/Loading';
import { Error } from '../components/Error';
import { BackButton } from '../components/BackButton';
import { Icon } from '../components/Icon';
import { getErrorMessage } from '../utils/error';
import type { PoemWithAuthor, Profile } from '../types';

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
    <div className="pt-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto pb-12">
      {/* Back Button */}
      <div className="mb-6">
        <BackButton />
      </div>

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-black mb-2">Search</h1>
        <p className="text-gray-600">Find poems and users</p>
      </div>

      {/* Search Form */}
      <div className="card p-6 mb-8">
        <form onSubmit={handleSearch} className="space-y-4">
          <div className="flex space-x-4">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="input-field flex-1"
              placeholder="Search poems, users..."
            />
            <button type="submit" className="btn-primary">
              Search
            </button>
          </div>

          {/* Search Type Tabs */}
          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={() => setSearchType('all')}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                searchType === 'all'
                  ? 'bg-black text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              All
            </button>
            <button
              type="button"
              onClick={() => setSearchType('poems')}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                searchType === 'poems'
                  ? 'bg-black text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Poems
            </button>
            <button
              type="button"
              onClick={() => setSearchType('users')}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                searchType === 'users'
                  ? 'bg-black text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Users
            </button>
          </div>
        </form>
      </div>

      {/* Loading State */}
      {loading && <LoadingSkeleton />}

      {/* Error State */}
      {error && <Error message={error} onRetry={() => query && performSearch(query)} />}

      {/* Results */}
      {!loading && !error && query && (
        <>
          {/* Poems Results */}
          {results.poems && results.poems.length > 0 && (
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-black mb-6">Poems</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {results.poems.map((poem) => (
                  <PoemCard key={poem.id} poem={poem} />
                ))}
              </div>
            </div>
          )}

          {/* Users Results */}
          {results.users && results.users.length > 0 && (
            <div>
              <h2 className="text-2xl font-bold text-black mb-6">Users</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {results.users.map((user) => (
                  <Link
                    key={user.id}
                    to={`/profile/${user.username}`}
                    className="card p-6 hover:shadow-lg transition-shadow"
                  >
                    <div className="flex items-center space-x-4">
                      {user.avatar_url ? (
                        <img
                          src={user.avatar_url}
                          alt={user.username}
                          className="w-16 h-16 rounded-full object-cover border border-gray-200"
                        />
                      ) : (
                        <div className="w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center border border-gray-200">
                          <Icon name="person" className="w-8 h-8 text-gray-400" />
                        </div>
                      )}
                      <div>
                        <h3 className="font-semibold text-black">{user.full_name || user.username}</h3>
                        <p className="text-sm text-gray-500">@{user.username}</p>
                        {user.bio && (
                          <p className="text-sm text-gray-600 mt-1 line-clamp-2">{user.bio}</p>
                        )}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* No Results */}
          {(!results.poems || results.poems.length === 0) &&
            (!results.users || results.users.length === 0) && (
              <div className="text-center py-12">
                <Icon name="search" className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No results found</h3>
                <p className="text-gray-600">Try a different search query</p>
              </div>
            )}
        </>
      )}

      {/* Initial State */}
      {!loading && !error && !query && (
        <div className="text-center py-12">
          <Icon name="search" className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Start searching</h3>
          <p className="text-gray-600">Enter a query above to find poems and users</p>
        </div>
      )}
    </div>
  );
};

