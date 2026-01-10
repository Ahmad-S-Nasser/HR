import React from 'react';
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
  LogOut
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

const AdminLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();

  const sidebarItems = [
    {
      title: 'Dashboard',
      url: '/admin',
      icon: LayoutDashboard
    },
    {
      title: 'All Vacancies',
      url: '/admin/vacancies',
      icon: FileText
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
    },
    {
      title: 'Candidates',
      url: '/admin/candidates',
      icon: Users
    },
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
      icon: Settings
    },
    {
      title: 'Insights',
      url: '/admin/insights',
      icon: LayoutDashboard
    },
    {
      title: 'System Settings',
      url: '/admin/system-settings',
      icon: Settings
    },
    {
      title: 'Activity Log',
      url: '/admin/activity-log',
      icon: FileText
    }
  ];

  const isActive = (path: string) => {
    if (path === '/admin') {
      return location.pathname === '/admin';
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
        <AdminSidebar items={sidebarItems} isActive={isActive} navigate={navigate} />

        <div className="flex-1 flex flex-col">
          {/* Top Header */}
          <header className="h-14 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-40">
            <div className="flex items-center justify-between px-6 h-full">
              <div className="flex items-center gap-4">
                <SidebarTrigger />
                <div className="flex items-center gap-3 px-2">
                  <img
                    src="/lovable-upload/00fdb391-732a-47d0-b1aa-cf4f4ec6c384.png"
                    alt="Hyrme Logo"
                    className="h-8 w-8"
                  />
                  <span className="font-bold text-xl text-foreground">Hyrme Company Portal</span>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <span className="text-sm text-muted-foreground">Welcome, {user?.name || 'Company Admin'}</span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate('/')}
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  Switch to Applicant Portal
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleLogout}
                  className="text-muted-foreground hover:text-foreground hover:bg-muted"
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  Logout
                </Button>
              </div>
            </div>
          </header>

          {/* Main Content */}
          <main className="flex-1">
            <Outlet />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};

interface AdminSidebarProps {
  items: Array<{
    title: string;
    url: string;
    icon: React.ComponentType<{ className?: string }>;
  }>;
  isActive: (path: string) => boolean;
  navigate: (path: string) => void;
}

const AdminSidebar: React.FC<AdminSidebarProps> = ({ items, isActive, navigate }) => {
  const { state } = useSidebar();
  const collapsed = state === 'collapsed';

  return (
    <Sidebar className={collapsed ? 'w-14' : 'w-60'} collapsible="icon">
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className={collapsed ? 'hidden' : ''}>
            Navigation
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    onClick={() => navigate(item.url)}
                    className={`${isActive(item.url)
                      ? 'bg-primary text-primary-foreground font-medium'
                      : 'hover:bg-muted/50'
                      } transition-colors`}
                  >
                    <item.icon className="h-4 w-4 mr-2" />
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