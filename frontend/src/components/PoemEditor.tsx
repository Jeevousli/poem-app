import { useState } from 'react';
import { ImageUpload } from './ImageUpload';
import type { Poem } from '../types';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Label } from './ui/label';
import { Card, CardContent } from './ui/card';
import { Separator } from './ui/separator';

interface PoemEditorProps {
  poem?: Poem;
  onSubmit: (data: { title: string; content: string; cover_url?: string | null; is_published: boolean; cover_file?: File }) => Promise<void>;
  onCancel?: () => void;
  isLoading?: boolean;
  onCoverUpload?: (poemId: string, file: File) => Promise<string>;
}

export const PoemEditor = ({ poem, onSubmit, onCancel, isLoading = false, onCoverUpload }: PoemEditorProps) => {
  const [title, setTitle] = useState(poem?.title || '');
  const [content, setContent] = useState(poem?.content || '');
  const [coverUrl, setCoverUrl] = useState(poem?.cover_url || '');
  const [coverFile, setCoverFile] = useState<File | null>(null);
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

    if (!poem && !coverFile) {
      setError('Cover image is required');
      return;
    }

    try {
      await onSubmit({
        title: title.trim(),
        content: content.trim(),
        cover_url: coverUrl.trim() || null,
        is_published: isPublished,
        cover_file: coverFile || undefined,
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

  const handleFileSelect = (file: File) => {
    setCoverFile(file);
  };

  return (
    <Card className="glass-panel border-white/40 shadow-xl max-w-3xl mx-auto">
      <CardContent className="p-8">
        <form onSubmit={handleSubmit} className="space-y-8">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm animate-fade-in-up">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Visuals Column */}
            <div className="space-y-6">
              <div className="space-y-4">
                <Label className="text-base font-serif font-bold">Cover Visualization <span className="text-red-400">*</span></Label>
                <ImageUpload
                  currentImage={coverUrl}
                  onUpload={poem?.id ? handleCoverUpload : undefined}
                  onFileSelect={!poem?.id ? handleFileSelect : undefined}
                  label="Upload artwork related to your poem"
                  aspectRatio="16/9"
                  disabled={isLoading}
                />
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider text-center">
                  Visuals enhance the poetic experience
                </p>
              </div>
            </div>

            {/* Content Column */}
            <div className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="title" className="text-base font-serif font-bold">Poem Title</Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="The Silent Echo..."
                  disabled={isLoading}
                  className="text-lg font-serif"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="content" className="text-base font-serif font-bold">Verses</Label>
                  <span className="text-[10px] text-muted-foreground">{content.length} chars</span>
                </div>
                <Textarea
                  id="content"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  rows={12}
                  className="resize-none font-serif text-lg leading-relaxed md:min-h-[300px]"
                  placeholder="Write your soul out..."
                  disabled={isLoading}
                />
              </div>

              <div className="flex items-center space-x-3 p-4 rounded-xl bg-black/5">
                <input
                  id="is_published"
                  type="checkbox"
                  checked={isPublished}
                  onChange={(e) => setIsPublished(e.target.checked)}
                  className="w-4 h-4 text-black border-gray-300 rounded focus:ring-black"
                  disabled={isLoading}
                />
                <Label htmlFor="is_published" className="cursor-pointer text-sm font-medium text-gray-700">
                  Publish to community immediately
                </Label>
              </div>
            </div>
          </div>

          <Separator className="bg-black/5" />

          <div className="flex items-center justify-end space-x-4">
            {onCancel && (
              <Button
                type="button"
                variant="ghost"
                onClick={onCancel}
                disabled={isLoading}
              >
                Cancel
              </Button>
            )}
            <Button
              type="submit"
              variant="premium"
              className="min-w-[150px]"
              disabled={isLoading}
            >
              {isLoading ? 'Composing...' : poem ? 'Update Poem' : 'Publish Poem'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};
