import { Icon } from './Icon';

interface ErrorProps {
  message: string;
  onRetry?: () => void;
}

export const Error = ({ message, onRetry }: ErrorProps) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
      <Icon name="close" className="w-16 h-16 text-gray-400" />
      <h3 className="text-xl font-semibold text-gray-900">Oops! Something went wrong</h3>
      <p className="text-gray-600 text-center max-w-md">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="btn-primary mt-4">
          Try Again
        </button>
      )}
    </div>
  );
};
