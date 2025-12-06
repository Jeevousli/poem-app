import { useEffect, useState, useCallback } from 'react';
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
import { Card } from '../components/ui/card';
import { Badge } from '../components/ui/badge';

export const PoemDetail = () => {
  const { id } = useParams<{ id: string }>();
  const [poem, setPoem] = useState<PoemWithAuthor | null>(null);
  const [comments, setComments] = useState<PoemCommentWithUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isLiking, setIsLiking] = useState(false);
  const [commentContent, setCommentContent] = useState('');
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);

  const loadPoem = useCallback(async () => {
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
  }, [id]);

  const recordView = useCallback(async () => {
    if (!id) return;
    try {
      await interactionsAPI.viewPoem(id);
    } catch (err) {
      console.error('Failed to record view:', err);
    }
  }, [id]);

  const loadComments = useCallback(async () => {
    if (!id) return;
    try {
      const response = await interactionsAPI.getComments(id);
      setComments(response.comments);
    } catch (err) {
      console.error('Failed to load comments:', err);
    }
  }, [id]);

  useEffect(() => {
    if (id) {
      loadPoem();
      loadComments();
      recordView();
    }
  }, [id, loadPoem, loadComments, recordView]);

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

  if (loading) return <div className="pt-24"><Loading /></div>;

  if (error || !poem) {
    return (
      <div className="pt-24 px-4 max-w-3xl mx-auto">
        <Error message={error || 'Poem not found'} onRetry={loadPoem} />
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-20 pb-24 md:pt-28 bg-background transition-colors duration-500">
      <div className="max-w-screen-md mx-auto px-4 sm:px-6 relative">
        
        {/* Navigation */}
        <div className="mb-8 md:mb-12 flex items-center justify-between animate-in fade-in slide-in-from-top-2 duration-500">
          <BackButton />
          <div className="flex items-center gap-2 text-sm text-muted-foreground bg-muted/20 backdrop-blur-md px-3 py-1 rounded-full border border-border shadow-sm">
             <Icon name="visibility" className="w-3.5 h-3.5" />
             <span>{poem.views_count} views</span>
          </div>
        </div>

        {/* Main Content Card */}
        <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
          
          {/* Header Info */}
          <div className="text-center space-y-6">
             <h1 className="text-4xl md:text-5xl lg:text-6xl font-serif font-bold text-foreground tracking-tight leading-tight text-shadow-sm">
               {poem.title}
             </h1>
             
             <div className="flex flex-col items-center gap-3">
               <Link to={`/profile/${poem.author.username}`} className="group">
                 <div className="flex items-center gap-3 pr-4 pl-1 py-1 bg-muted/20 backdrop-blur-md rounded-full border border-border/50 shadow-sm hover:shadow-md hover:bg-muted/40 transition-all duration-300">
                   <Avatar className="w-8 h-8 md:w-10 md:h-10 border border-background shadow-sm">
                     <AvatarImage src={poem.author.avatar_url || undefined} />
                     <AvatarFallback className="bg-muted text-muted-foreground text-xs md:text-sm">
                       {poem.author.username[0].toUpperCase()}
                     </AvatarFallback>
                   </Avatar>
                   <div className="text-left">
                     <p className="text-sm font-bold text-foreground leading-none group-hover:text-primary font-serif">
                       {poem.author.full_name || poem.author.username}
                     </p>
                     <p className="text-[10px] text-muted-foreground font-medium">@{poem.author.username}</p>
                   </div>
                 </div>
               </Link>
               <p className="text-xs font-medium tracking-widest text-muted-foreground/60 uppercase font-sans">
                 {new Date(poem.created_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
               </p>
             </div>
          </div>

          {/* Cover Image */}
          {poem.cover_url && (
            <div className="relative w-full aspect-video md:aspect-[21/9] rounded-3xl overflow-hidden shadow-2xl group">
              <img
                src={poem.cover_url}
                alt={poem.title}
                className="w-full h-full object-cover transition-transform duration-[1.5s] ease-out group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent opacity-20 dark:opacity-60" />
            </div>
          )}

          {/* Poem Content */}
          <div className="prose prose-lg md:prose-xl prose-p:font-serif prose-p:text-foreground/90 prose-p:leading-loose mx-auto max-w-2xl text-center">
            <div className="relative py-8 md:py-12">
               <span className="absolute top-0 left-1/2 -translate-x-1/2 text-4xl text-foreground/10 font-serif">“</span>
               <p className="whitespace-pre-line leading-[2] md:leading-[2.2] text-lg md:text-2xl tracking-wide">
                 {poem.content}
               </p>
               <span className="absolute bottom-0 left-1/2 -translate-x-1/2 text-4xl text-foreground/10 font-serif">”</span>
            </div>
          </div>

          <Separator className="opacity-50" />

          {/* Interactions Bar (Like & Comments) */}
          <div className="flex justify-center pb-8">
             <Button
               size="lg"
               variant="outline"
               className={`
                 rounded-full h-14 px-8 gap-3 border shadow-lg transition-all duration-300
                 ${poem.is_liked 
                   ? 'bg-red-50 dark:bg-red-900/20 border-red-100 dark:border-red-900/30 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/30 hover:border-red-200 shadow-red-100/50 dark:shadow-none' 
                   : 'bg-card hover:bg-accent hover:scale-105 border-border'
                 }
               `}
               onClick={handleLike}
               disabled={isLiking}
             >
               <Icon 
                 name={poem.is_liked ? "favorite" : "favoriteBorder"} 
                 className={`w-6 h-6 transition-transform ${isLiking ? 'scale-90' : 'scale-100'} ${poem.is_liked ? 'fill-current' : ''}`} 
               />
               <span className="font-serif text-lg font-medium">{poem.likes_count}</span>
             </Button>
          </div>

          {/* Comment Section */}
          <div className="max-w-2xl mx-auto space-y-8 pt-8">
            <div className="flex items-center gap-3 mb-6">
              <h3 className="text-2xl font-serif font-bold text-foreground">Comments</h3>
              <Badge variant="secondary" className="rounded-full px-3 bg-muted text-muted-foreground">
                {poem.comments_count || 0}
              </Badge>
            </div>

            {/* Comment Form */}
            <div className="glass-card rounded-2xl overflow-hidden shadow-lg">
              <div className="p-4 md:p-6 space-y-4">
                <Textarea
                  placeholder="Share your thoughts..."
                  className="min-h-[100px] resize-none bg-transparent border-none focus-visible:ring-0 text-base font-serif placeholder:text-muted-foreground/50 p-0 text-foreground"
                  value={commentContent}
                  onChange={(e) => setCommentContent(e.target.value)}
                />
                <div className="flex justify-between items-center border-t border-border/50 pt-4">
                   <span className="text-xs text-muted-foreground italic">Be kind and poetic</span>
                   <Button 
                     onClick={handleComment}
                     disabled={isSubmittingComment || !commentContent.trim()}
                     className="rounded-full px-6 font-serif"
                   >
                     Post
                   </Button>
                </div>
              </div>
            </div>

            {/* Comments List */}
            <div className="space-y-6 pl-2 md:pl-4">
              {comments.length === 0 ? (
                <div className="text-center py-12 opacity-50">
                  <p className="font-serif italic text-lg text-muted-foreground">No whispers yet...</p>
                </div>
              ) : (
                comments.map((comment) => (
                  <div key={comment.id} className="relative pl-6 border-l border-border animate-in fade-in slide-in-from-bottom-2">
                    {/* Timeline dot */}
                    <div className="absolute -left-[5px] top-0 w-2.5 h-2.5 rounded-full bg-background border-2 border-border" />
                    
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Link to={`/profile/${comment.user.username}`} className="flex items-center gap-2 group">
                          <Avatar className="w-6 h-6 border border-border shadow-sm">
                            <AvatarImage src={comment.user.avatar_url || undefined} />
                            <AvatarFallback className="text-[10px] bg-muted text-muted-foreground">
                              {comment.user.username[0].toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <span className="font-serif font-bold text-sm text-foreground group-hover:underline decoration-border underline-offset-2">
                            {comment.user.full_name || comment.user.username}
                          </span>
                        </Link>
                        <span className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider">
                          {new Date(comment.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                        </span>
                      </div>
                      <p className="text-foreground/80 font-serif leading-relaxed text-base">
                        {comment.content}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
