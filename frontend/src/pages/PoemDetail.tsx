import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { poemsAPI, interactionsAPI } from '../services/api';
import { Loading } from '../components/Loading';
import { Error } from '../components/Error';
import { BackButton } from '../components/BackButton';
import { Icon } from '../components/Icon';
import { getErrorMessage } from '../utils/error';
import type { PoemWithAuthor, PoemCommentWithUser } from '../types';
import { Button } from '../components/ui/button';
import { Textarea } from '../components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '../components/ui/avatar';
import { Separator } from '../components/ui/separator';
import { Card, CardContent } from '../components/ui/card';

export const PoemDetail = () => {
  const { id } = useParams<{ id: string }>();
  const [poem, setPoem] = useState<PoemWithAuthor | null>(null);
  const [comments, setComments] = useState<PoemCommentWithUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isLiking, setIsLiking] = useState(false);
  const [commentContent, setCommentContent] = useState('');
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);

  useEffect(() => {
    if (id) {
      loadPoem();
      loadComments();
      recordView();
    }
  }, [id]);

  const loadPoem = async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const response = await poemsAPI.getById(id);
      setPoem(response.poem);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const recordView = async () => {
    if (!id) return;
    try {
      await interactionsAPI.viewPoem(id);
    } catch (err) {
      console.error('Failed to record view:', err);
    }
  };

  const loadComments = async () => {
    if (!id) return;
    try {
      const response = await interactionsAPI.getComments(id);
      setComments(response.comments);
    } catch (err) {
      console.error('Failed to load comments:', err);
    }
  };

  const handleLike = async () => {
    if (!id || !poem) return;
    setIsLiking(true);
    try {
      const response = await interactionsAPI.likePoem(id);
      setPoem({
        ...poem,
        is_liked: response.liked,
        likes_count: response.liked ? (poem.likes_count || 0) + 1 : Math.max((poem.likes_count || 0) - 1, 0),
      });
    } catch (err) {
      console.error('Failed to like poem:', err);
    } finally {
      setIsLiking(false);
    }
  };

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || !commentContent.trim()) return;
    setIsSubmittingComment(true);
    try {
      const response = await interactionsAPI.createComment(id, commentContent.trim());
      setComments([response.comment, ...comments]);
      setCommentContent('');
      if (poem) {
        setPoem({
          ...poem,
          comments_count: (poem.comments_count || 0) + 1,
        });
      }
    } catch (err) {
      console.error('Failed to create comment:', err);
    } finally {
      setIsSubmittingComment(false);
    }
  };

  if (loading) return <div className="pt-20"><Loading /></div>;

  if (error || !poem) {
    return (
      <div className="pt-20 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
        <Error message={error || 'Poem not found'} onRetry={loadPoem} />
      </div>
    );
  }

  return (
    <div className="pt-20 pb-20 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative">

      <div className="absolute top-24 left-4 z-10">
        <BackButton />
      </div>

      <div className="space-y-8 animate-fade-in-up md:pl-16">

        {/* Poem Container */}
        <div className="relative">
          {poem.cover_url && (
            <div className="relative w-full h-80 md:h-[500px] mb-[-40px] z-0 rounded-3xl overflow-hidden shadow-xl">
              <img
                src={poem.cover_url}
                alt={poem.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-white/90 via-white/20 to-transparent" />
            </div>
          )}

          <div className={`relative z-10 ${poem.cover_url ? 'pt-10' : ''}`}>
            <Card className="glass-panel border-none shadow-2xl">
              <CardContent className="p-8 md:p-12 space-y-8">
                {/* Header */}
                <div className="text-center space-y-4">
                  <h1 className="text-4xl md:text-5xl font-serif font-black text-black tracking-tight leading-tight">
                    {poem.title}
                  </h1>
                  <div className="flex flex-col items-center justify-center space-y-2">
                    <Link to={`/profile/${poem.author.username}`} className="group flex items-center space-x-2 bg-white/50 px-4 py-2 rounded-full hover:bg-white/80 transition-colors">
                      <Avatar className="w-8 h-8 border border-white shadow-sm group-hover:scale-105 transition-transform">
                        <AvatarImage src={poem.author.avatar_url || undefined} />
                        <AvatarFallback>{poem.author.username[0].toUpperCase()}</AvatarFallback>
                      </Avatar>
                      <span className="text-sm font-medium font-serif text-gray-800">
                        by {poem.author.full_name || poem.author.username}
                      </span>
                    </Link>
                    <div className="flex items-center space-x-2 text-xs text-muted-foreground uppercase tracking-widest font-sans">
                      <span>{new Date(poem.created_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
                    </div>
                  </div>
                </div>

                <div className="flex justify-center">
                  <Icon name="moreHorizontal" className="w-8 h-8 text-black/10" />
                </div>

                {/* Content */}
                <div className="prose prose-xl prose-p:font-serif prose-p:text-gray-800 prose-p:leading-loose text-center max-w-2xl mx-auto">
                  <p className="whitespace-pre-line">{poem.content}</p>
                </div>

                <Separator className="bg-black/5" />

                {/* Actions */}
                <div className="flex justify-center items-center space-x-6">
                  <Button
                    variant="ghost"
                    size="lg"
                    className={`rounded-full gap-2 transition-all duration-300 ${poem.is_liked ? 'text-red-500 bg-red-50 hover:bg-red-100/50' : 'text-gray-500 hover:bg-black/5 hover:text-black'}`}
                    onClick={handleLike}
                    disabled={isLiking}
                  >
                    <Icon name={poem.is_liked ? "favorite" : "favoriteBorder"} className={`w-6 h-6 ${poem.is_liked ? 'fill-current' : ''}`} />
                    <span className="font-serif text-lg">{poem.likes_count}</span>
                  </Button>

                  <div className="flex items-center gap-2 text-gray-400">
                    <Icon name="visibility" className="w-5 h-5" />
                    <span className="font-serif text-sm">{poem.views_count} views</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Comments Section */}
        <div className="max-w-2xl mx-auto pt-8">
          <h3 className="text-2xl font-serif font-bold text-center mb-8 flex items-center justify-center gap-2">
            <Icon name="comment" className="w-5 h-5 opacity-40" />
            Discussion ({poem.comments_count || 0})
          </h3>

          <div className="bg-white border border-black/5 rounded-2xl p-6 mb-12 shadow-sm space-y-4">
            <div className="flex gap-4">
              {/* Current User Avatar Placeholder if needed, but we don't have it easily in scope without Context hook call again or profile check. 
                          Ideally useAuth().profile should be used here if we want to show current user avatar. 
                      */}
              <div className="flex-1">
                <Textarea
                  placeholder="Share your thoughts..."
                  className="bg-transparent min-h-[100px] border-none focus-visible:ring-0 focus-visible:ring-offset-0 px-0 text-base font-serif resize-none placeholder:text-gray-400"
                  value={commentContent}
                  onChange={(e) => setCommentContent(e.target.value)}
                />
              </div>
            </div>
            <div className="flex justify-end">
              <Button
                disabled={isSubmittingComment || !commentContent.trim()}
                onClick={handleComment}
                className="rounded-full px-6"
              >
                Post Comment
              </Button>
            </div>
          </div>

          <div className="space-y-6">
            {comments.length === 0 ? (
              <div className="text-center py-12 text-gray-400 italic font-serif">
                No thoughts shared yet. Be the first to reflect on this poem.
              </div>
            ) : (
              comments.map((comment) => (
                <div key={comment.id} className="group flex gap-4 animate-fade-in items-start">
                  <Link to={`/profile/${comment.user.username}`} className="flex-shrink-0">
                    <Avatar className="w-10 h-10 border border-black/5 transition-transform group-hover:scale-105">
                      <AvatarImage src={comment.user.avatar_url || undefined} />
                      <AvatarFallback className="bg-gray-50 text-gray-600 font-serif text-xs">{comment.user.username[0].toUpperCase()}</AvatarFallback>
                    </Avatar>
                  </Link>
                  <div className="flex-1">
                    <div className="bg-gray-50/50 hover:bg-gray-50 transition-colors p-4 rounded-2xl rounded-tl-sm border border-black/5">
                      <div className="flex justify-between items-center mb-2">
                        <Link to={`/profile/${comment.user.username}`} className="font-serif font-bold text-sm text-black hover:underline decoration-black/20 underline-offset-2">
                          {comment.user.full_name || comment.user.username}
                        </Link>
                        <span className="text-[10px] text-gray-400 uppercase tracking-widest font-medium">
                          {new Date(comment.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                        </span>
                      </div>
                      <p className="text-gray-800 text-sm leading-relaxed font-serif tracking-wide">
                        {comment.content}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

