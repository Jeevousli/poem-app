import { Link } from 'react-router-dom';
import { Icon } from './Icon';
import type { PoemWithAuthor } from '../types';
import { Card, CardContent, CardFooter } from './ui/card';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Badge } from './ui/badge';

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
    <Link to={`/poem/${poem.id}`} className="group block h-full">
      <Card className="h-full overflow-hidden border-white/40 bg-white/60 backdrop-blur-md shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] hover:bg-white/80">

        {/* Cover Image */}
        <div className="aspect-[16/9] w-full overflow-hidden bg-gray-100">
          {poem.cover_url ? (
            <img
              src={poem.cover_url}
              alt={poem.title}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gray-50 text-gray-300">
              <Icon name="image" className="w-12 h-12 opacity-20" />
            </div>
          )}
        </div>

        <CardContent className="p-5 space-y-3">
          <div className="flex items-center justify-between">
            {/* Author */}
            <div className="flex items-center space-x-2">
              <Avatar className="w-6 h-6 ring-2 ring-white">
                <AvatarImage src={poem.author.avatar_url || undefined} />
                <AvatarFallback className="text-[10px]">
                  {poem.author.username.slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <span className="text-xs font-medium text-muted-foreground group-hover:text-black transition-colors">
                {poem.author.username}
              </span>
            </div>
            <span className="text-[10px] text-muted-foreground bg-black/5 px-2 py-1 rounded-full">
              {formatDate(poem.created_at)}
            </span>
          </div>

          <h3 className="text-xl font-serif font-bold text-black tracking-tight leading-none group-hover:text-primary transition-colors">
            {poem.title}
          </h3>

          <p className="text-sm text-gray-600 line-clamp-3 font-serif leading-relaxed opacity-80 group-hover:opacity-100 transition-opacity">
            {snippet}
          </p>
        </CardContent>

        <CardFooter className="p-5 pt-0 flex justify-between items-center text-xs text-muted-foreground border-t border-gray-100/50 mt-auto">
          <div className="flex items-center space-x-4 pt-4">
            <div className="flex items-center space-x-1 group/stat">
              <Icon name="visibility" className="w-3.5 h-3.5 group-hover/stat:text-black transition-colors" />
              <span>{poem.views_count || 0}</span>
            </div>
            <div className="flex items-center space-x-1 group/stat">
              <Icon
                name={poem.is_liked ? "favorite" : "favoriteBorder"}
                className={`w-3.5 h-3.5 transition-colors ${poem.is_liked ? 'text-red-500' : 'group-hover/stat:text-red-500'}`}
              />
              <span>{poem.likes_count || 0}</span>
            </div>
          </div>

          <div className="pt-4">
            <Badge variant="secondary" className="text-[10px] h-5 bg-black/5 hover:bg-black/10 text-gray-700">
              Read Poem
            </Badge>
          </div>
        </CardFooter>
      </Card>
    </Link>
  );
};
