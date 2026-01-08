import React from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Building2,
  Search,
  BarChart3,
  FileText,
  Bell,
  Settings,
  User,
  LogOut
} from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';

const Navbar: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, logout, hasRole, user } = useAuth();
  const isCandidate = hasRole('Candidate');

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
    { path: '/', label: 'Home', icon: Building2 },
    { path: '/jobs', label: 'Find Jobs', icon: Search },
    { path: '/dashboard', label: 'Dashboard', icon: BarChart3, protected: true },
    { path: '/applications', label: 'My Applications', icon: FileText, protected: true },
    { path: '/notifications', label: 'Notifications', icon: Bell, badge: 3, protected: true }
  ];

  return (
    <nav className="bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <div
            className="flex items-center gap-3 cursor-pointer"
            onClick={() => navigate('/')}
          >
            <img
              src="/lovable-upload/00fdb391-732a-47d0-b1aa-cf4f4ec6c384.png"
              alt="Hyrme Logo"
              className="h-8 w-8"
            />
            <span className="font-bold text-xl text-foreground">Hyrme</span>
          </div>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center space-x-1">
            {navItems.map((item) => (
              <Button
                key={item.path}
                variant={isActive(item.path) ? "default" : "ghost"}
                size="sm"
                onClick={() => item.protected ? handleProtectedNavigation(item.path) : navigate(item.path)}
                className={`relative ${isActive(item.path)
                  ? 'bg-primary text-primary-foreground'
                  : 'hover:bg-muted'
                  }`}
              >
                <item.icon className="h-4 w-4 mr-2" />
                {item.label}
                {item.badge && isAuthenticated && (
                  <Badge
                    variant="destructive"
                    className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center p-0 text-[10px]"
                  >
                    {item.badge}
                  </Badge>
                )}
              </Button>
            ))}
          </div>

          {/* User Actions */}
          <div className="flex items-center gap-3">
            {(!isAuthenticated || !isCandidate) && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleProtectedNavigation('/admin')}
              >
                Company Portal
              </Button>
            )}

            {isAuthenticated ? (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => navigate('/profile')}
                >
                  <User className="h-4 w-4 mr-2" />
                  {isAuthenticated ? (user?.name || 'Profile') : 'Profile'}
                </Button>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => navigate('/settings')}
                >
                  <Settings className="h-4 w-4 mr-2" />
                  Settings
                </Button>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleLogout}
                >
                  <LogOut className="h-4 w-4" />
                </Button>
              </>
            ) : (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate('/login')}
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
                {item.badge && isAuthenticated && (
                  <Badge
                    variant="destructive"
                    className="absolute -top-1 -right-1 h-4 w-4 p-0 text-xs"
                  >
                    {item.badge}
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