import { useNavigate } from 'react-router-dom';
import { Icon } from './Icon';

interface BackButtonProps {
  to?: string;
  className?: string;
}

export const BackButton = ({ to, className = '' }: BackButtonProps) => {
  const navigate = useNavigate();

  const handleClick = () => {
    if (to) {
      navigate(to);
    } else {
      navigate(-1);
    }
  };

  return (
    <button
      onClick={handleClick}
      className={`flex items-center space-x-2 text-gray-600 hover:text-black transition-colors ${className}`}
    >
      <Icon name="arrowBack" className="w-5 h-5" />
      <span className="text-sm font-medium">Back</span>
    </button>
  );
};

