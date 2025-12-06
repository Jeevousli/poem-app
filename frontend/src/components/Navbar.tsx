import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Icon } from './Icon';
import { Button } from './ui/button';
import { Avatar, AvatarImage, AvatarFallback } from './ui/avatar';
import { cn } from '../lib/utils';
import { useState, useEffect } from 'react';
import { ThemeToggle } from './ThemeToggle';
import { Sheet, SheetContent, SheetTrigger } from './ui/sheet';

export const Navbar = () => {
  const { user, profile, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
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
        "sticky top-0 left-0 right-0 z-50 transition-all duration-500 ease-out border-b border-transparent w-full",
        scrolled ? "glass-panel py-2" : "bg-transparent py-4"
      )}
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between relative">
          {/* Logo - Always Left */}
          <Link to="/" className="flex items-center space-x-3 group relative z-10">
            <div className={cn(
              "p-2 rounded-xl transition-all duration-300",
              scrolled ? "bg-primary/5 group-hover:bg-primary/10" : "bg-white/40 dark:bg-black/40 group-hover:bg-white/60 dark:group-hover:bg-black/60 backdrop-blur-sm"
            )}>
              <Icon name="libraryBooks" className="w-6 h-6 text-foreground" />
            </div>
            <span className="text-xl md:text-2xl font-serif font-bold text-foreground tracking-tight">Poetry</span>
          </Link>

          {/* Desktop Navigation - Center */}
          <div className="hidden md:flex items-center absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
            <div className={cn(
              "flex items-center space-x-1 px-2 py-1.5 rounded-full transition-all duration-300",
              scrolled ? "bg-transparent" : "bg-white/30 dark:bg-black/30 backdrop-blur-md border border-white/20 dark:border-white/10 shadow-sm"
            )}>
              {navLinks.map((link) => (
                <Link key={link.path} to={link.path}>
                  <Button
                    variant="ghost"
                    className={cn(
                      "rounded-full px-5 h-9 transition-all duration-300 font-serif text-sm tracking-wide hover:bg-primary/5",
                      isActive(link.path)
                        ? "bg-primary text-primary-foreground hover:bg-primary/90 shadow-md"
                        : "text-muted-foreground hover:text-foreground"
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
          </div>

          {/* Desktop Actions - Right */}
          <div className="hidden md:flex items-center space-x-3 relative z-10">
            <ThemeToggle />

            <Link to={`/profile/${profile?.username || user.id}`}>
              <div className={cn(
                "flex items-center space-x-3 p-1.5 pr-4 rounded-full transition-all duration-300",
                "hover:bg-primary/5 border border-transparent hover:border-primary/10 group",
                scrolled ? "bg-primary/5" : "bg-white/40 dark:bg-black/40 backdrop-blur-sm shadow-sm"
              )}>
                <Avatar className="w-8 h-8 border-2 border-white dark:border-gray-800 shadow-sm group-hover:scale-105 transition-transform">
                  <AvatarImage src={profile?.avatar_url || undefined} alt={profile?.username} />
                  <AvatarFallback className="bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900 text-[10px]">
                    <Icon name="person" className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                  </AvatarFallback>
                </Avatar>
                <span className="text-sm font-medium font-serif text-foreground group-hover:text-foreground">
                  {profile?.username || 'Profile'}
                </span>
              </div>
            </Link>

            <Button
              variant="ghost"
              size="icon"
              onClick={handleLogout}
              className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-full w-10 h-10 transition-colors"
              title="Logout"
            >
              <Icon name="logout" className="w-5 h-5" />
            </Button>
          </div>

          {/* Mobile Menu Trigger - Right */}
          <div className="flex md:hidden items-center gap-4">
            <ThemeToggle />
            
            <Sheet open={isOpen} onOpenChange={setIsOpen}>
              <SheetTrigger asChild>
                 <Button variant="ghost" size="icon" className="relative z-50">
                    <Icon name="menu" className="w-6 h-6 text-foreground" />
                 </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[300px] sm:w-[400px] glass-panel border-l border-white/20 dark:border-white/10 p-0">
                 <div className="flex flex-col h-full p-6">
                    <div className="flex items-center space-x-4 mb-8">
                      <Avatar className="w-12 h-12 border-2 border-white dark:border-gray-800 shadow-md">
                        <AvatarImage src={profile?.avatar_url || undefined} />
                        <AvatarFallback className="bg-gray-100 dark:bg-gray-800 text-gray-500">
                          {profile?.username?.[0]?.toUpperCase() || 'U'}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                         <p className="font-serif font-bold text-lg text-foreground">{profile?.full_name || profile?.username}</p>
                         <p className="text-sm text-muted-foreground">@{profile?.username}</p>
                      </div>
                    </div>

                    <div className="space-y-2 flex-1">
                       {navLinks.map((link) => (
                         <Link 
                           key={link.path} 
                           to={link.path} 
                           onClick={() => setIsOpen(false)}
                           className={cn(
                             "flex items-center space-x-4 p-4 rounded-2xl transition-all duration-200",
                             isActive(link.path) 
                               ? "bg-primary text-primary-foreground shadow-lg" 
                               : "hover:bg-primary/5 text-muted-foreground hover:text-foreground"
                           )}
                         >
                            <Icon name={link.icon as any} className="w-5 h-5" />
                            <span className="font-serif font-medium text-lg">{link.label}</span>
                         </Link>
                       ))}
                       
                       <Link 
                          to={`/profile/${profile?.username || user.id}`}
                          onClick={() => setIsOpen(false)}
                          className="flex items-center space-x-4 p-4 rounded-2xl hover:bg-primary/5 text-muted-foreground hover:text-foreground transition-all duration-200"
                       >
                          <Icon name="person" className="w-5 h-5" />
                          <span className="font-serif font-medium text-lg">Profile</span>
                       </Link>
                    </div>

                    <Button 
                      variant="ghost" 
                      onClick={() => {
                        handleLogout();
                        setIsOpen(false);
                      }}
                      className="w-full justify-start space-x-4 p-4 rounded-2xl text-destructive hover:bg-destructive/10"
                    >
                       <Icon name="logout" className="w-5 h-5" />
                       <span className="font-serif font-medium text-lg">Log Out</span>
                    </Button>
                 </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </nav>
  );
};
