import { Link } from 'react-router-dom';
import { Icon } from './Icon';
import type { PoemWithAuthor } from '../types';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';

interface PoemCardProps {
  poem: PoemWithAuthor;
}

export const PoemCard = ({ poem }: PoemCardProps) => {
  const snippet = poem.content.length > 120
    ? poem.content.substring(0, 120) + '...'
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
    <Link to={`/poem/${poem.id}`} className="group block h-full">
      <div className="glass-card h-full rounded-2xl overflow-hidden transition-all duration-500 hover:scale-[1.02] hover:shadow-[0_20px_40px_-12px_rgba(0,0,0,0.15)] flex flex-col">

        {/* Cover Image */}
        <div className="aspect-[16/9] w-full overflow-hidden bg-black/5 relative">
          {poem.cover_url ? (
            <img
              src={poem.cover_url}
              alt={poem.title}
              className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-white/40 text-black/10 group-hover:bg-white/50 transition-colors">
              <Icon name="libraryBooks" className="w-12 h-12 opacity-20 mb-2" />
            </div>
          )}
          {/* Overlay gradient */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        </div>

        <div className="p-5 flex-1 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            {/* Author */}
            <div className="flex items-center space-x-2">
              <Avatar className="w-6 h-6 ring-2 ring-white/50 shadow-sm">
                <AvatarImage src={poem.author.avatar_url || undefined} />
                <AvatarFallback className="text-[10px] bg-gradient-to-br from-gray-100 to-gray-200">
                  {poem.author.username.slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <span className="text-xs font-semibold tracking-wide text-gray-600 group-hover:text-black transition-colors">
                {poem.author.username}
              </span>
            </div>
            <span className="text-[10px] text-gray-400 font-medium font-sans bg-black/5 px-2 py-0.5 rounded-full">
              {formatDate(poem.created_at)}
            </span>
          </div>

          <h3 className="text-xl font-serif font-bold text-black leading-tight mb-3 group-hover:underline decoration-1 underline-offset-4 decoration-black/20">
            {poem.title}
          </h3>

          <p className="text-sm text-gray-600/90 line-clamp-3 font-serif leading-relaxed flex-1">
            {snippet}
          </p>

          <div className="flex justify-between items-center pt-4 mt-4 border-t border-black/5">
             <div className="flex items-center space-x-4 text-xs font-medium text-gray-500">
                <div className="flex items-center gap-1">
                   <Icon name="visibility" className="w-3.5 h-3.5" />
                   <span>{poem.views_count || 0}</span>
                </div>
                <div className="flex items-center gap-1">
                   <Icon 
                      name={poem.is_liked ? "favorite" : "favoriteBorder"} 
                      className={`w-3.5 h-3.5 ${poem.is_liked ? 'text-red-500' : ''}`} 
                   />
                   <span>{poem.likes_count || 0}</span>
                </div>
             </div>
             <span className="text-xs font-bold text-black opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300">
                Read Now →
             </span>
          </div>
        </div>
      </div>
    </Link>
  );
};
