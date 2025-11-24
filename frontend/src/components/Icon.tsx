// Icon wrapper component untuk Material Icons dari react-icons
import {
  MdHome,
  MdSearch,
  MdAdd,
  MdAnalytics,
  MdPerson,
  MdLogout,
  MdFavorite,
  MdFavoriteBorder,
  MdVisibility,
  MdComment,
  MdEdit,
  MdDelete,
  MdArrowBack,
  MdUpload,
  MdClose,
  MdCheck,
  MdSettings,
  MdLibraryBooks,
  MdShare,
} from 'react-icons/md';

interface IconProps {
  name: string;
  className?: string;
  onClick?: () => void;
}

const iconMap: Record<string, React.ComponentType<{ className?: string; onClick?: () => void }>> = {
  home: MdHome,
  search: MdSearch,
  add: MdAdd,
  analytics: MdAnalytics,
  person: MdPerson,
  logout: MdLogout,
  favorite: MdFavorite,
  favoriteBorder: MdFavoriteBorder,
  visibility: MdVisibility,
  comment: MdComment,
  edit: MdEdit,
  delete: MdDelete,
  arrowBack: MdArrowBack,
  upload: MdUpload,
  close: MdClose,
  check: MdCheck,
  settings: MdSettings,
  libraryBooks: MdLibraryBooks,
  share: MdShare,
};

export const Icon = ({ name, className = '', onClick }: IconProps) => {
  const IconComponent = iconMap[name] || MdHome;
  return <IconComponent className={className} onClick={onClick} />;
};
