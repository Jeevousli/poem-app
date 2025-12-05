import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Icon } from './Icon';
import { Button } from './ui/button';
import { Avatar, AvatarImage, AvatarFallback } from './ui/avatar';
import { cn } from '../lib/utils';
import { useState, useEffect } from 'react';
import { ThemeToggle } from './ThemeToggle';

export const Navbar = () => {
  const { user, profile, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navLinks = [
    { path: '/', label: 'Home', icon: 'home' },
    { path: '/search', label: 'Explore', icon: 'search' },
    { path: '/upload', label: 'Create', icon: 'add' },
    { path: '/analytics', label: 'Analytics', icon: 'analytics' },
  ];

  const isActive = (path: string) => location.pathname === path;

  if (!user) return null;

  return (
    <nav
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300 border-b border-transparent",
        scrolled ? "bg-white/70 backdrop-blur-xl border-white/20 shadow-sm" : "bg-transparent"
      )}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-3 group">
            <div className="p-2 rounded-xl bg-black/5 group-hover:bg-black/10 transition-colors">
              <Icon name="libraryBooks" className="w-6 h-6 text-black" />
            </div>
            <span className="text-2xl font-serif font-bold text-black tracking-tight">Poetry</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-2">
            {navLinks.map((link) => (
              <Link key={link.path} to={link.path}>
                <Button
                  variant={isActive(link.path) ? "secondary" : "ghost"}
                  className={cn(
                    "rounded-full px-6 transition-all duration-300 font-serif",
                    isActive(link.path) ? "bg-black text-white hover:bg-black/90 shadow-md" : "text-gray-600 hover:bg-white/50 hover:text-black"
                  )}
                >
                  <span className="mr-2">
                    <Icon name={link.icon as any} className="w-4 h-4" />
                  </span>
                  {link.label}
                </Button>
              </Link>
            ))}
          </div>

          {/* User Profile & Actions */}
          <div className="flex items-center space-x-4">
            <div className="flex items-center gap-2">
              <ThemeToggle />
            </div>

            <Link to={`/profile/${profile?.username || user.id}`}>
              <div className={cn(
                "flex items-center space-x-3 p-1.5 pr-4 rounded-full transition-all duration-300",
                "hover:bg-white/60 border border-transparent hover:border-white/40 group bg-white/30 backdrop-blur-sm"
              )}>
                <Avatar className="w-9 h-9 border-2 border-white shadow-sm group-hover:scale-105 transition-transform">
                  <AvatarImage src={profile?.avatar_url || undefined} alt={profile?.username} />
                  <AvatarFallback className="bg-gradient-to-br from-gray-100 to-gray-200">
                    <Icon name="person" className="w-4 h-4 text-gray-500" />
                  </AvatarFallback>
                </Avatar>
                <span className="hidden sm:block text-sm font-medium font-serif text-gray-800 group-hover:text-black">
                  {profile?.username || 'Profile'}
                </span>
              </div>
            </Link>

            <Button
              variant="ghost"
              size="icon"
              onClick={handleLogout}
              className="text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-full w-10 h-10 transition-colors"
              title="Logout"
            >
              <Icon name="logout" className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Bar (Bottom) - Always Sticky */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-xl border-t border-white/20 shadow-lg z-50 pb-safe">
        <div className="flex justify-around items-center p-2">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={cn(
                "flex flex-col items-center p-3 rounded-2xl transition-all duration-200 w-16",
                isActive(link.path)
                  ? "text-black bg-black/5"
                  : "text-gray-400 hover:text-gray-600"
              )}
            >
              <Icon name={link.icon as any} className={cn("w-6 h-6 mb-1", isActive(link.path) ? "stroke-[2.5px]" : "")} />
              <span className="text-[10px] font-medium font-serif">{link.label}</span>
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
};
