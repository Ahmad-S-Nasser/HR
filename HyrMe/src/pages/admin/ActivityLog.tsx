import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { 
  Activity, 
  Search, 
  Filter, 
  Download, 
  Calendar,
  User,
  FileText,
  Users,
  Settings,
  Trash2
} from 'lucide-react';

interface LogEntry {
  id: string;
  timestamp: string;
  action: string;
  actionType: 'vacancy' | 'assessment' | 'interview' | 'user' | 'system';
  user: string;
  details: string;
  ipAddress: string;
  severity: 'low' | 'medium' | 'high';
}

const ActivityLog: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterUser, setFilterUser] = useState('all');
  const [filterAction, setFilterAction] = useState('all');
  const [filterDate, setFilterDate] = useState('last7days');

  const [logs] = useState<LogEntry[]>([
    {
      id: '1',
      timestamp: '2024-03-10 14:30:25',
      action: 'Published Vacancy',
      actionType: 'vacancy',
      user: 'Sarah Johnson',
      details: 'Published "Senior React Developer" vacancy',
      ipAddress: '192.168.1.100',
      severity: 'low'
    },
    {
      id: '2',
      timestamp: '2024-03-10 14:25:15',
      action: 'Created Assessment',
      actionType: 'assessment',
      user: 'Mike Chen',
      details: 'Created "JavaScript Fundamentals" assessment with 15 questions',
      ipAddress: '192.168.1.101',
      severity: 'low'
    },
    {
      id: '3',
      timestamp: '2024-03-10 14:20:45',
      action: 'User Login',
      actionType: 'user',
      user: 'David Kim',
      details: 'Successful login from desktop browser',
      ipAddress: '192.168.1.102',
      severity: 'low'
    },
    {
      id: '4',
      timestamp: '2024-03-10 14:15:30',
      action: 'Updated Vacancy',
      actionType: 'vacancy',
      user: 'Sarah Johnson',
      details: 'Modified salary range for "Product Manager" position',
      ipAddress: '192.168.1.100',
      severity: 'medium'
    },
    {
      id: '5',
      timestamp: '2024-03-10 14:10:20',
      action: 'Suspended User',
      actionType: 'user',
      user: 'Admin',
      details: 'Suspended HR account for Lisa Rodriguez',
      ipAddress: '192.168.1.1',
      severity: 'high'
    },
    {
      id: '6',
      timestamp: '2024-03-10 14:05:10',
      action: 'Scheduled Interview',
      actionType: 'interview',
      user: 'Mike Chen',
      details: 'Scheduled interview for John Doe - Frontend Developer position',
      ipAddress: '192.168.1.101',
      severity: 'low'
    },
    {
      id: '7',
      timestamp: '2024-03-10 14:00:00',
      action: 'System Backup',
      actionType: 'system',
      user: 'System',
      details: 'Automated daily backup completed successfully',
      ipAddress: 'localhost',
      severity: 'low'
    },
    {
      id: '8',
      timestamp: '2024-03-10 13:55:45',
      action: 'Deleted Assessment',
      actionType: 'assessment',
      user: 'Sarah Johnson',
      details: 'Deleted "Outdated PHP Test" assessment',
      ipAddress: '192.168.1.100',
      severity: 'medium'
    }
  ]);

  const hrUsers = ['All Users', 'Sarah Johnson', 'Mike Chen', 'David Kim', 'Lisa Rodriguez'];
  const actionTypes = ['All Actions', 'Vacancy', 'Assessment', 'Interview', 'User', 'System'];

  const getActionIcon = (type: string) => {
    switch (type) {
      case 'vacancy':
        return <FileText className="h-4 w-4" />;
      case 'assessment':
        return <Users className="h-4 w-4" />;
      case 'interview':
        return <Calendar className="h-4 w-4" />;
      case 'user':
        return <User className="h-4 w-4" />;
      case 'system':
        return <Settings className="h-4 w-4" />;
      default:
        return <Activity className="h-4 w-4" />;
    }
  };

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'high':
        return <Badge variant="destructive">High</Badge>;
      case 'medium':
        return <Badge variant="default" className="bg-warning text-warning-foreground">Medium</Badge>;
      case 'low':
        return <Badge variant="secondary">Low</Badge>;
      default:
        return <Badge variant="secondary">{severity}</Badge>;
    }
  };

  const filteredLogs = logs.filter(log => {
    const matchesSearch = log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         log.details.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         log.user.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesUser = filterUser === 'all' || log.user === filterUser;
    const matchesAction = filterAction === 'all' || log.actionType === filterAction.toLowerCase();
    
    return matchesSearch && matchesUser && matchesAction;
  });

  const activitySummary = {
    totalLogs: logs.length,
    todayLogs: logs.filter(log => log.timestamp.startsWith('2024-03-10')).length,
    highSeverity: logs.filter(log => log.severity === 'high').length,
    uniqueUsers: new Set(logs.map(log => log.user)).size
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Activity Log</h1>
          <p className="text-muted-foreground mt-2">Track and monitor all system activities</p>
        </div>
        
        <Button variant="outline">
          <Download className="h-4 w-4 mr-2" />
          Export Logs
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Logs</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activitySummary.totalLogs}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Activity</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activitySummary.todayLogs}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">High Priority</CardTitle>
            <Badge variant="destructive" className="h-4 w-4 rounded-full p-0" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{activitySummary.highSeverity}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activitySummary.uniqueUsers}</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filters
          </CardTitle>
          <CardDescription>
            Filter activity logs by user, action type, and date range
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-4">
            <div className="space-y-2">
              <Label htmlFor="search">Search</Label>
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  id="search"
                  placeholder="Search logs..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8"
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="user-filter">HR Account</Label>
              <Select value={filterUser} onValueChange={setFilterUser}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {hrUsers.map(user => (
                    <SelectItem key={user} value={user === 'All Users' ? 'all' : user}>
                      {user}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="action-filter">Action Type</Label>
              <Select value={filterAction} onValueChange={setFilterAction}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {actionTypes.map(action => (
                    <SelectItem key={action} value={action === 'All Actions' ? 'all' : action.toLowerCase()}>
                      {action}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="date-filter">Date Range</Label>
              <Select value={filterDate} onValueChange={setFilterDate}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="today">Today</SelectItem>
                  <SelectItem value="last7days">Last 7 days</SelectItem>
                  <SelectItem value="last30days">Last 30 days</SelectItem>
                  <SelectItem value="last3months">Last 3 months</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Activity Log Table */}
      <Card>
        <CardHeader>
          <CardTitle>Activity Logs</CardTitle>
          <CardDescription>
            Showing {filteredLogs.length} of {logs.length} log entries
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Timestamp</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>User</TableHead>
                <TableHead>Details</TableHead>
                <TableHead>IP Address</TableHead>
                <TableHead>Severity</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredLogs.map((log) => (
                <TableRow key={log.id}>
                  <TableCell className="text-sm text-muted-foreground">
                    {log.timestamp}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {getActionIcon(log.actionType)}
                      <span className="font-medium">{log.action}</span>
                    </div>
                  </TableCell>
                  <TableCell>{log.user}</TableCell>
                  <TableCell className="max-w-md truncate">{log.details}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {log.ipAddress}
                  </TableCell>
                  <TableCell>{getSeverityBadge(log.severity)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default ActivityLog;