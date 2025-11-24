import { useState } from 'react';
import { ImageUpload } from './ImageUpload';
import type { Poem } from '../types';

interface PoemEditorProps {
  poem?: Poem;
  onSubmit: (data: { title: string; content: string; cover_url?: string | null; is_published: boolean }) => Promise<void>;
  onCancel?: () => void;
  isLoading?: boolean;
  onCoverUpload?: (poemId: string, file: File) => Promise<string>;
}

export const PoemEditor = ({ poem, onSubmit, onCancel, isLoading = false, onCoverUpload }: PoemEditorProps) => {
  const [title, setTitle] = useState(poem?.title || '');
  const [content, setContent] = useState(poem?.content || '');
  const [coverUrl, setCoverUrl] = useState(poem?.cover_url || '');
  const [isPublished, setIsPublished] = useState(poem?.is_published ?? false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!title.trim()) {
      setError('Title is required');
      return;
    }

    if (!content.trim()) {
      setError('Content is required');
      return;
    }

    try {
      await onSubmit({
        title: title.trim(),
        content: content.trim(),
        cover_url: coverUrl.trim() || null,
        is_published: isPublished,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save poem');
    }
  };

  const handleCoverUpload = async (file: File) => {
    if (poem?.id && onCoverUpload) {
      try {
        const url = await onCoverUpload(poem.id, file);
        setCoverUrl(url);
      } catch (err) {
        throw err;
      }
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
          {error}
        </div>
      )}

      {/* Title */}
      <div>
        <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
          Title
        </label>
        <input
          id="title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="input-field"
          placeholder="Enter poem title..."
          disabled={isLoading}
        />
      </div>

      {/* Cover Image Upload */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Cover Image (optional)
        </label>
        {poem?.id && onCoverUpload ? (
          <ImageUpload
            currentImage={coverUrl}
            onUpload={handleCoverUpload}
            label="Upload Cover Image"
            aspectRatio="16/9"
            disabled={isLoading}
          />
        ) : (
          <input
            id="cover_url"
            type="url"
            value={coverUrl}
            onChange={(e) => setCoverUrl(e.target.value)}
            className="input-field"
            placeholder="https://example.com/image.jpg"
            disabled={isLoading}
          />
        )}
        {coverUrl && !poem?.id && (
          <div className="mt-2">
            <img
              src={coverUrl}
              alt="Cover preview"
              className="w-full h-48 object-cover rounded-xl"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = 'none';
              }}
            />
          </div>
        )}
      </div>

      {/* Content */}
      <div>
        <label htmlFor="content" className="block text-sm font-medium text-gray-700 mb-2">
          Content
        </label>
        <textarea
          id="content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={12}
          className="input-field resize-none"
          placeholder="Write your poem here..."
          disabled={isLoading}
        />
        <p className="mt-1 text-xs text-gray-500">{content.length} characters</p>
      </div>

      {/* Published Toggle */}
      <div className="flex items-center space-x-3">
        <input
          id="is_published"
          type="checkbox"
          checked={isPublished}
          onChange={(e) => setIsPublished(e.target.checked)}
          className="w-4 h-4 text-black border-gray-300 rounded focus:ring-black"
          disabled={isLoading}
        />
        <label htmlFor="is_published" className="text-sm font-medium text-gray-700">
          Publish immediately
        </label>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-end space-x-3 pt-4 border-t border-gray-200">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="btn-secondary"
            disabled={isLoading}
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          className="btn-primary"
          disabled={isLoading}
        >
          {isLoading ? 'Saving...' : poem ? 'Update Poem' : 'Create Poem'}
        </button>
      </div>
    </form>
  );
};
