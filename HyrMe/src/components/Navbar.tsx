import React from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Building2,
  Search,
  BarChart3,
  FileText,
  Book,
  Bell,
  Settings,
  User,
  LogOut
} from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';

import { useNotifications } from '@/hooks/useNotifications';

const Navbar: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, logout, hasRole, user } = useAuth();
  const { unreadCount } = useNotifications();
  const isCandidate = hasRole('Candidate');

  // Debug logging
  React.useEffect(() => {
    console.log('User:', user);
    console.log('Is Candidate:', isCandidate);
    if (user?.roles) {
      console.log('Roles:', user.roles);
      console.log('Type of roles:', typeof user.roles);
      console.log('Is Array?', Array.isArray(user.roles));
    }
  }, [user, isCandidate]);

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  const handleProtectedNavigation = (path: string) => {
    if (isAuthenticated) {
      navigate(path);
    } else {
      toast.info("Please login to access this portal.");
      navigate('/login', { state: { from: path } });
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  }

  const navItems = [
    { path: '/welcome', label: 'My Home', icon: Building2 },
    { path: '/jobs', label: 'Find Jobs', icon: Search },
    { path: '/bookmarks', label: 'Saved Jobs', icon: Book, protected: true },
    { path: '/dashboard', label: 'Dashboard', icon: BarChart3, protected: true },
    { path: '/applications', label: 'My Applications', icon: FileText, protected: true },
    { path: '/notifications', label: 'Notifications', icon: Bell, badge: unreadCount, protected: true }
  ];

  return (
    <nav className="bg-background/80 backdrop-blur-md sticky top-0 z-50 w-full border-b border-border/40">
      <div className="container mx-auto px-4 md:px-8">
        <div className="flex items-center justify-between h-16 md:h-20">

          {/* Logo Section */}
          <div
            className="flex items-center gap-2.5 group cursor-pointer"
            onClick={() => {
              if (location.pathname === '/') {
                window.scrollTo({ top: 0, behavior: 'smooth' });
              } else {
                navigate('/');
                window.scrollTo(0, 0);
              }
            }}
          >
            <div className="p-1.5 rounded-xl bg-primary/10 group-hover:bg-primary/20 transition-colors">
              <img
                src="/lovable-upload/00fdb391-732a-47d0-b1aa-cf4f4ec6c384.png"
                alt="Hyrme Logo"
                className="h-7 w-7 md:h-8 md:w-8 object-contain"
              />
            </div>
            <span className="font-bold text-xl md:text-2xl tracking-tight text-foreground">
              Hyrme
            </span>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center space-x-1">
            {navItems.map((item) => (
              <Button
                key={item.path}
                variant="ghost"
                size="sm"
                onClick={() => item.protected ? handleProtectedNavigation(item.path) : navigate(item.path)}
                className={`relative px-4 py-2 text-sm font-medium transition-all duration-200 group flex items-center gap-2 overflow-visible ${isActive(item.path)
                  ? 'text-primary hover:text-primary hover:bg-transparent'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                  }`}
              >
                <item.icon className={`h-4 w-4 transition-transform duration-200 ${isActive(item.path) ? 'scale-110' : 'group-hover:scale-110'}`} />
                {item.label}
                {isActive(item.path) && (
                  <span className="absolute bottom-0 left-4 right-4 h-0.5 bg-primary rounded-full" />
                )}
                {isAuthenticated && item.badge !== undefined && item.badge > 0 && (
                  <Badge
                    variant="destructive"
                    className="absolute -top-1.5 -right-1.5 h-4 w-4 flex items-center justify-center p-0 text-[10px] shadow-sm border-2 border-background animate-in zoom-in duration-200"
                  >
                    {item.badge > 99 ? '99+' : item.badge}
                  </Badge>
                )}
              </Button>
            ))}
          </div>

          {/* Actions Section */}
          <div className="flex items-center gap-3 md:gap-4">
            {/* Company Portal button removed */}

            <div className="h-8 w-px bg-border/60 mx-1 hidden md:block" />

            {isAuthenticated && (
              <div className="flex items-center gap-1.5 md:gap-2">
                {/* Hide Profile Button for HR/Admin */}
                {(!hasRole('HR') && !hasRole('Admin')) && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => navigate('/profile')}
                    className={`rounded-full px-3 md:px-4 flex items-center gap-2 h-10 ${isActive('/profile') ? 'bg-muted' : ''}`}
                  >
                    <div className="h-7 w-7 rounded-full bg-gradient-to-tr from-primary/20 to-secondary/20 flex items-center justify-center text-primary border border-primary/10">
                      <User className="h-4 w-4" />
                    </div>
                    <span className="hidden md:inline font-medium text-sm">{user?.name || 'Profile'}</span>
                  </Button>
                )}

                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => navigate('/settings')}
                  className={`h-10 w-10 rounded-full transition-colors ${isActive('/settings') ? 'bg-muted text-primary' : 'text-muted-foreground hover:text-foreground hover:bg-muted'}`}
                  title="Settings"
                >
                  <Settings className="h-[18px] w-[18px]" />
                </Button>

                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleLogout}
                  className="h-10 w-10 rounded-full text-muted-foreground hover:text-destructive hover:bg-destructive/5"
                  title="Logout"
                >
                  <LogOut className="h-[18px] w-[18px]" />
                </Button>
              </div>
            )}

            {!isAuthenticated && (
              <Button
                onClick={() => navigate('/login')}
                className="rounded-full px-6 font-semibold shadow-lg shadow-primary/20 hover:shadow-primary/30 active:scale-95 transition-all h-10"
              >
                Login
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      <div className="md:hidden border-t bg-background">
        <div className="flex items-center justify-around py-2">
          {navItems.slice(0, 4).map((item) => (
            <Button
              key={item.path}
              variant="ghost"
              size="sm"
              onClick={() => item.protected ? handleProtectedNavigation(item.path) : navigate(item.path)}
              className={`flex flex-col h-auto py-2 px-3 ${isActive(item.path) ? 'text-primary' : 'text-muted-foreground'
                }`}
            >
              <div className="relative">
                <item.icon className="h-4 w-4" />
                {isAuthenticated && item.badge !== undefined && item.badge > 0 && (
                  <Badge
                    variant="destructive"
                    className="absolute -top-2 -right-2 h-4 w-4 p-0 text-[10px] flex items-center justify-center border border-background animate-in zoom-in duration-200"
                  >
                    {item.badge > 99 ? '99+' : item.badge}
                  </Badge>
                )}
              </div>
              <span className="text-xs mt-1">{item.label}</span>
            </Button>
          ))}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/profile')}
            className={`flex flex-col h-auto py-2 px-3 ${isActive('/profile') ? 'text-primary' : 'text-muted-foreground'
              }`}
          >
            <User className="h-4 w-4" />
            <span className="text-xs mt-1">Profile</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/settings')}
            className={`flex flex-col h-auto py-2 px-3 ${isActive('/settings') ? 'text-primary' : 'text-muted-foreground'
              }`}
          >
            <Settings className="h-4 w-4" />
            <span className="text-xs mt-1">Settings</span>
          </Button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;