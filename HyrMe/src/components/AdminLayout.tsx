import React, { useEffect, useRef } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';

import {
  SidebarProvider,
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger,
  useSidebar
} from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import {
  LayoutDashboard,
  FileText,
  Users,
  ClipboardList,
  Calendar,
  Settings,
  Building2,
  LogOut,
  Activity,
  LineChart,
  CreditCard,
  Briefcase
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

const AdminLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const mainContentRef = useRef<HTMLElement>(null);

  // Scroll to top on route change
  useEffect(() => {
    // Attempt to scroll the main content area (if it has overflow)
    if (mainContentRef.current) {
      mainContentRef.current.scrollTo(0, 0);
    }
    // Also scroll the window to be safe (in case layout is not fully fixed-height)
    window.scrollTo(0, 0);
  }, [location.pathname]);

  // ... items arrays remain the same ...

  const recruitmentItems = [
    {
      title: 'Dashboard',
      url: '/admin/dashboard',
      icon: LayoutDashboard
    },
    {
      title: 'All Vacancies',
      url: '/admin/vacancies',
      icon: FileText
    },
    {
      title: 'Candidates',
      url: '/admin/candidates',
      icon: Users
    },
    {
      title: 'Assessments',
      url: '/admin/assessments',
      icon: ClipboardList
    },
    {
      title: 'Interviews',
      url: '/admin/interviews',
      icon: Calendar
    }
  ];

  const systematicItems = [
    {
      title: 'Company Management',
      url: '/admin/company-profile',
      icon: Building2
    },
    {
      title: 'HR Management',
      url: '/admin/hr-management',
      icon: Users
    },
    {
      title: 'Subscription',
      url: '/admin/subscription',
      icon: CreditCard
    },
    {
      title: 'Insights',
      url: '/admin/insights',
      icon: LineChart
    },
    {
      title: 'System Settings',
      url: '/admin/system-settings',
      icon: Settings
    },
    {
      title: 'Activity Log',
      url: '/admin/activity-log',
      icon: Activity
    }
  ];

  const isActive = (path: string) => {
    if (path === '/admin/dashboard') {
      return location.pathname === '/admin/dashboard';
    }
    return location.pathname.startsWith(path);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        <AdminSidebar
          recruitmentItems={recruitmentItems}
          sharedItems={systematicItems}
          isActive={isActive}
          navigate={navigate}
        />

        <div className="flex-1 flex flex-col min-w-0">
          {/* Top Header */}
          <header className="h-16 border-b border-border/40 bg-background/80 backdrop-blur-md sticky top-0 z-40 transition-all px-4 md:px-6">
            {/* ... header content ... */}
            <div className="flex items-center justify-between h-full">
              <div className="flex items-center gap-4">
                <SidebarTrigger className="hover:bg-accent transition-colors" />
                <div className="flex items-center gap-3">
                  {/* Breadcrumb / Module Indicator */}
                  <div className="flex items-center text-sm font-medium text-muted-foreground">
                    <span className="cursor-pointer hover:text-foreground transition-colors" onClick={() => navigate('/admin')}>Modules</span>
                    <span className="mx-2 text-muted-foreground/50">/</span>
                    <span className="flex items-center gap-1.5 text-foreground bg-primary/10 px-2 py-0.5 rounded-md">
                      <Briefcase className="h-3.5 w-3.5" />
                      Recruitment
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => navigate('/admin')}
                  className="text-sm font-medium text-muted-foreground hover:text-primary hover:bg-primary/5 hidden md:flex items-center gap-2"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  Switch Module
                </Button>

                <div className="h-4 w-px bg-border mx-1 hidden md:block" />

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleLogout}
                  className="text-sm font-medium text-muted-foreground hover:text-destructive hover:bg-destructive/5 flex items-center gap-2"
                >
                  <LogOut className="h-4 w-4" />
                  <span className="hidden sm:inline">Logout</span>
                </Button>
              </div>
            </div>
          </header>

          {/* Main Content */}
          <main
            ref={mainContentRef}
            className="flex-1 p-6 overflow-auto scroll-smooth"
          >
            <Outlet />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};

interface AdminSidebarProps {
  recruitmentItems: Array<{
    title: string;
    url: string;
    icon: React.ComponentType<{ className?: string }>;
  }>;
  sharedItems: Array<{
    title: string;
    url: string;
    icon: React.ComponentType<{ className?: string }>;
  }>;
  isActive: (path: string) => boolean;
  navigate: (path: string) => void;
}

const AdminSidebar: React.FC<AdminSidebarProps> = ({ recruitmentItems, sharedItems, isActive, navigate }) => {
  const { state } = useSidebar();
  const collapsed = state === 'collapsed';

  return (
    <Sidebar className={collapsed ? 'w-14' : 'w-64'} collapsible="icon" variant="sidebar">
      <SidebarContent className="bg-gradient-to-b from-gray-900 to-gray-950 text-white">

        {/* Logo Area */}
        <div className={`h-16 flex items-center px-4 mb-2 ${collapsed ? 'justify-center' : ''} border-b border-white/10`}>
          <div className="flex items-center gap-3">
            <div className="p-1.5 rounded-lg bg-primary/20 shrink-0">
              <img
                src="/lovable-upload/00fdb391-732a-47d0-b1aa-cf4f4ec6c384.png"
                alt="Hyrme Logo"
                className="h-6 w-6 object-contain"
              />
            </div>
            {!collapsed && (
              <div className="flex flex-col">
                <span className="font-bold text-lg tracking-tight leading-none text-white">Hyrme</span>
                <span className="text-[10px] text-white/50 uppercase tracking-widest font-semibold mt-0.5">Admin Portal</span>
              </div>
            )}
          </div>
        </div>

        {/* Recruitment Module Section */}
        <SidebarGroup>
          <SidebarGroupLabel className={`text-white/40 uppercase tracking-wider text-xs font-semibold px-4 mb-2 ${collapsed ? 'hidden' : 'block'}`}>
            Recruitment
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {recruitmentItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    onClick={() => navigate(item.url)}
                    tooltip={item.title}
                    className={`w-full justify-start gap-3 h-10 px-3 rounded-md transition-all duration-200 group ${isActive(item.url)
                      ? 'bg-primary text-white font-medium shadow-[0_0_15px_rgba(var(--primary),0.5)]'
                      : 'text-gray-400 hover:text-white hover:bg-white/10'
                      }`}
                  >
                    <item.icon className={`h-4 w-4 shrink-0 transition-colors ${isActive(item.url) ? 'text-white' : 'text-gray-400 group-hover:text-white'}`} />
                    {!collapsed && <span>{item.title}</span>}
                    {isActive(item.url) && !collapsed && (
                      <div className="ml-auto w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                    )}
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Separator */}
        <div className="my-2 mx-4 border-t border-white/10" />

        {/* Shared / System Section */}
        <SidebarGroup>
          <SidebarGroupLabel className={`text-white/40 uppercase tracking-wider text-xs font-semibold px-4 mb-2 ${collapsed ? 'hidden' : 'block'}`}>
            Management & Settings
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {sharedItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    onClick={() => navigate(item.url)}
                    tooltip={item.title}
                    className={`w-full justify-start gap-3 h-10 px-3 rounded-md transition-all duration-200 group ${isActive(item.url)
                      ? 'bg-white/10 text-white font-medium'
                      : 'text-gray-400 hover:text-white hover:bg-white/5'
                      }`}
                  >
                    <item.icon className={`h-4 w-4 shrink-0 ${isActive(item.url) ? 'text-white' : 'text-gray-400 group-hover:text-white'}`} />
                    {!collapsed && <span>{item.title}</span>}
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

      </SidebarContent>
    </Sidebar>
  );
};

export default AdminLayout;