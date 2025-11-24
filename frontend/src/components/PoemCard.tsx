import { Link } from 'react-router-dom';
import { Icon } from './Icon';
import type { PoemWithAuthor } from '../types';

interface PoemCardProps {
  poem: PoemWithAuthor;
}

export const PoemCard = ({ poem }: PoemCardProps) => {
  const snippet = poem.content.length > 150 
    ? poem.content.substring(0, 150) + '...' 
    : poem.content;

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <Link to={`/poem/${poem.id}`} className="block">
      <div className="card p-6 hover:shadow-lg transition-all duration-200">
        {/* Cover Image (if available) */}
        {poem.cover_url && (
          <div className="mb-4 -mx-6 -mt-6">
            <img
              src={poem.cover_url}
              alt={poem.title}
              className="w-full h-48 object-cover rounded-t-2xl"
            />
          </div>
        )}

        {/* Title */}
        <h3 className="text-xl font-semibold text-black mb-2 line-clamp-2">
          {poem.title}
        </h3>

        {/* Content Snippet */}
        <p className="text-gray-600 text-sm leading-relaxed mb-4 line-clamp-3">
          {snippet}
        </p>

        {/* Author & Meta */}
        <div className="flex items-center justify-between pt-4 border-t border-gray-100">
          <div className="flex items-center space-x-3">
            {poem.author.avatar_url ? (
              <img
                src={poem.author.avatar_url}
                alt={poem.author.username}
                className="w-8 h-8 rounded-full object-cover border border-gray-200"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center border border-gray-200">
                <Icon name="person" className="w-4 h-4 text-gray-600" />
              </div>
            )}
            <div>
              <p className="text-sm font-medium text-gray-900">
                {poem.author.full_name || poem.author.username}
              </p>
              <p className="text-xs text-gray-500">{formatDate(poem.created_at)}</p>
            </div>
          </div>

          {/* Stats */}
          <div className="flex items-center space-x-4 text-xs text-gray-500">
            <span className="flex items-center space-x-1">
              <Icon name="visibility" className="w-4 h-4" />
              <span>{poem.views_count || 0}</span>
            </span>
            <span className="flex items-center space-x-1">
              {poem.is_liked ? (
                <Icon name="favorite" className="w-4 h-4 text-red-500" />
              ) : (
                <Icon name="favoriteBorder" className="w-4 h-4" />
              )}
              <span>{poem.likes_count || 0}</span>
            </span>
            {poem.comments_count !== undefined && (
              <span className="flex items-center space-x-1">
                <Icon name="comment" className="w-4 h-4" />
                <span>{poem.comments_count}</span>
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
};
