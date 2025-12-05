import { useState, useRef } from 'react';
import { Icon } from './Icon';
import { Button } from './ui/button';
import { cn } from '@/lib/utils';

interface ImageUploadProps {
    currentImage?: string | null;
    onUpload?: (file: File) => Promise<void>;
    onFileSelect?: (file: File) => void;
    onRemove?: () => void;
    label?: string;
    aspectRatio?: string;
    disabled?: boolean;
}

export const ImageUpload = ({
    currentImage,
    onUpload,
    onFileSelect,
    onRemove,
    label,
    aspectRatio = '16/9',
    disabled = false,
}: ImageUploadProps) => {
    const [preview, setPreview] = useState<string | null>(currentImage || null);
    const [isUploading, setIsUploading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Validate file type
        if (!file.type.startsWith('image/')) {
            setError('Please select an image file');
            return;
        }

        // Validate file size (5MB)
        if (file.size > 5 * 1024 * 1024) {
            setError('File size must be less than 5MB');
            return;
        }

        setError(null);

        // Create preview
        const reader = new FileReader();
        reader.onloadend = () => {
            setPreview(reader.result as string);
        };
        reader.readAsDataURL(file);

        // If onFileSelect is provided, just pass the file (local handling)
        if (onFileSelect) {
            onFileSelect(file);
        } else if (onUpload) {
            // If onUpload is provided, upload immediately
            handleUpload(file);
        }
    };

    const handleUpload = async (file: File) => {
        if (!onUpload) return;

        setIsUploading(true);
        setError(null);

        try {
            await onUpload(file);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to upload image');
            setPreview(currentImage || null); // Revert preview on error
        } finally {
            setIsUploading(false);
        }
    };

    const handleRemove = () => {
        setPreview(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
        if (onRemove) {
            onRemove();
        }
    };

    const handleClick = () => {
        if (!disabled && !isUploading) {
            fileInputRef.current?.click();
        }
    };

    return (
        <div className="space-y-3">
            {label && (
                <label className="block text-sm font-medium text-gray-700 font-serif mb-1">{label}</label>
            )}

            {/* Preview/Upload Area */}
            <div
                className={cn(
                    "relative group overflow-hidden transition-all duration-300",
                    "border-2 border-dashed rounded-2xl",
                    disabled || isUploading ? 'cursor-not-allowed opacity-70' : 'cursor-pointer hover:border-black/20 hover:bg-black/5',
                    error ? 'border-red-300 bg-red-50/50' : 'border-black/10 bg-white/40'
                )}
                style={{ aspectRatio }}
                onClick={handleClick}
            >
                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleFileSelect}
                    disabled={disabled || isUploading}
                />

                {preview ? (
                    <>
                        <img
                            src={preview}
                            alt="Preview"
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                        {!disabled && (
                            <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                <div className="flex items-center space-x-3 transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                                    <Button
                                        type="button"
                                        variant="secondary"
                                        size="sm"
                                        className="rounded-full shadow-lg h-9 w-9 p-0"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleClick();
                                        }}
                                    >
                                        <Icon name="upload" className="w-4 h-4" />
                                    </Button>
                                    {onRemove && (
                                        <Button
                                            type="button"
                                            variant="destructive"
                                            size="sm"
                                            className="rounded-full shadow-lg h-9 w-9 p-0"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleRemove();
                                            }}
                                        >
                                            <Icon name="delete" className="w-4 h-4" />
                                        </Button>
                                    )}
                                </div>
                            </div>
                        )}
                    </>
                ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center">
                        {isUploading ? (
                            <div className="space-y-4">
                                <div className="w-10 h-10 border-4 border-black/10 border-t-black rounded-full animate-spin mx-auto" />
                                <p className="text-sm font-medium font-serif text-gray-500">Uploading masterpiece...</p>
                            </div>
                        ) : (
                            <div className="space-y-3 group-hover:scale-105 transition-transform duration-300">
                                <div className="w-12 h-12 rounded-full bg-black/5 flex items-center justify-center mx-auto mb-2 text-gray-400 group-hover:bg-black group-hover:text-white transition-colors">
                                    <Icon name="upload" className="w-6 h-6" />
                                </div>
                                <div className="space-y-1">
                                    <p className="text-sm font-semibold text-gray-900 font-serif">
                                        Click to upload
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        SVG, PNG, JPG or GIF (max. 5MB)
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {error && (
                <p className="text-sm text-red-500 flex items-center gap-1 font-medium animate-fade-in-up">
                    <Icon name="warning" className="w-4 h-4" />
                    {error}
                </p>
            )}
        </div>
    );
};
