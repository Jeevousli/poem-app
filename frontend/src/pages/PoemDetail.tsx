import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { poemsAPI, interactionsAPI } from '../services/api';
import { Loading } from '../components/Loading';
import { Error } from '../components/Error';
import { BackButton } from '../components/BackButton';
import { Icon } from '../components/Icon';
import { getErrorMessage } from '../utils/error';
import type { PoemWithAuthor, PoemCommentWithUser } from '../types';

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

  if (loading) {
    return <Loading />;
  }

  if (error || !poem) {
    return (
      <div className="pt-20 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
        <Error message={error || 'Poem not found'} onRetry={loadPoem} />
      </div>
    );
  }

  return (
    <div className="pt-20 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto pb-12">
      {/* Back Button */}
      <div className="mb-6">
        <BackButton />
      </div>

      {/* Cover Image */}
      {poem.cover_url && (
        <img
          src={poem.cover_url}
          alt={poem.title}
          className="w-full h-64 md:h-96 object-cover rounded-2xl mb-8"
        />
      )}

      {/* Poem Content */}
      <div className="card p-8 mb-8">
        <h1 className="text-4xl font-bold text-black mb-4">{poem.title}</h1>
        
        {/* Author Info */}
        <Link
          to={`/profile/${poem.author.username}`}
          className="flex items-center space-x-3 mb-6 pb-6 border-b border-gray-100"
        >
          {poem.author.avatar_url ? (
            <img
              src={poem.author.avatar_url}
              alt={poem.author.username}
              className="w-10 h-10 rounded-full object-cover"
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center border border-gray-200">
              <Icon name="person" className="w-5 h-5 text-gray-400" />
            </div>
          )}
          <div>
            <p className="font-medium text-black">{poem.author.full_name || poem.author.username}</p>
            <p className="text-sm text-gray-500">@{poem.author.username}</p>
          </div>
        </Link>

        {/* Poem Content */}
        <div className="prose prose-lg max-w-none mb-6">
          <p className="text-gray-800 leading-relaxed whitespace-pre-line text-lg">
            {poem.content}
          </p>
        </div>

        {/* Stats & Actions */}
        <div className="flex items-center justify-between pt-6 border-t border-gray-100">
          <div className="flex items-center space-x-6">
            <button
              onClick={handleLike}
              disabled={isLiking}
              className={`flex items-center space-x-2 px-4 py-2 rounded-full transition-colors ${
                poem.is_liked
                  ? 'bg-red-50 text-red-600 hover:bg-red-100'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {poem.is_liked ? (
                <Icon name="favorite" className="w-5 h-5" />
              ) : (
                <Icon name="favoriteBorder" className="w-5 h-5" />
              )}
              <span>{poem.likes_count || 0}</span>
            </button>
            <span className="flex items-center space-x-2 text-gray-600">
              <Icon name="visibility" className="w-5 h-5" />
              <span>{poem.views_count || 0}</span>
            </span>
            <span className="flex items-center space-x-2 text-gray-600">
              <Icon name="comment" className="w-5 h-5" />
              <span>{poem.comments_count || 0}</span>
            </span>
          </div>
        </div>
      </div>

      {/* Comments Section */}
      <div className="card p-8">
        <h2 className="text-2xl font-bold text-black mb-6">Comments</h2>

        {/* Comment Form */}
        <form onSubmit={handleComment} className="mb-8">
          <textarea
            value={commentContent}
            onChange={(e) => setCommentContent(e.target.value)}
            placeholder="Write a comment..."
            rows={3}
            className="input-field resize-none mb-4"
            disabled={isSubmittingComment}
          />
          <button
            type="submit"
            className="btn-primary"
            disabled={isSubmittingComment || !commentContent.trim()}
          >
            {isSubmittingComment ? 'Posting...' : 'Post Comment'}
          </button>
        </form>

        {/* Comments List */}
        {comments.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No comments yet. Be the first to comment!</p>
        ) : (
          <div className="space-y-6">
            {comments.map((comment) => (
              <div key={comment.id} className="pb-6 border-b border-gray-100 last:border-0">
                <div className="flex items-center space-x-3 mb-3">
                  {comment.user.avatar_url ? (
                    <img
                      src={comment.user.avatar_url}
                      alt={comment.user.username}
                      className="w-8 h-8 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center">
                      <span className="text-xs font-medium text-gray-600">
                        {comment.user.username[0].toUpperCase()}
                      </span>
                    </div>
                  )}
                  <div>
                    <p className="font-medium text-black">{comment.user.full_name || comment.user.username}</p>
                    <p className="text-xs text-gray-500">
                      {new Date(comment.created_at).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </p>
                  </div>
                </div>
                <p className="text-gray-700 leading-relaxed">{comment.content}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

