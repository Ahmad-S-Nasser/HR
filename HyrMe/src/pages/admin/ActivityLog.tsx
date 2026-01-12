import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from '@/components/ui/pagination';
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
  Trash2,
  AlertTriangle
} from 'lucide-react';
import { activityLogsApi, ActivityLog as LogEntry } from '@/services/api/activityLogsApi';
import { toast } from 'sonner';
import ExportButton from '@/components/ExportButton';

const ActivityLog: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterUser, setFilterUser] = useState('all');
  const [filterAction, setFilterAction] = useState('all');
  const [filterDate, setFilterDate] = useState('all');
  const [page, setPage] = useState(1);
  const [pageSize] = useState(20);

  const [loading, setLoading] = useState(false);
  const [logsData, setLogsData] = useState<any>(null);
  const [statsData, setStatsData] = useState<any>({
    totalLogs: 0,
    todayLogs: 0,
    highSeverityLogs: 0,
    uniqueUsers: 0
  });

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const today = new Date();
      let startDateStr = undefined;
      let endDateStr = undefined;

      if (filterDate === 'today') {
        startDateStr = today.toISOString().split('T')[0];
        endDateStr = new Date(today.setHours(23, 59, 59, 999)).toISOString();
      } else if (filterDate === 'last7days') {
        const d = new Date();
        d.setDate(d.getDate() - 7);
        startDateStr = d.toISOString();
      } else if (filterDate === 'last30days') {
        const d = new Date();
        d.setDate(d.getDate() - 30);
        startDateStr = d.toISOString();
      }

      const params = {
        searchTerm: searchTerm || undefined,
        userId: filterUser !== 'all' ? filterUser : undefined,
        actionType: filterAction !== 'all' ? filterAction : undefined,
        startDate: startDateStr,
        endDate: endDateStr,
        pageNumber: page,
        pageSize: pageSize
      };

      const result = await activityLogsApi.getLogs(params);
      if (result.isSuccess) {
        setLogsData(result.data);
      }

      const statsResult = await activityLogsApi.getStats({ startDate: startDateStr, endDate: endDateStr });
      if (statsResult.isSuccess) {
        setStatsData(statsResult.data);
      }

    } catch (error) {
      console.error('Failed to fetch activity logs:', error);
      toast.error('Failed to load activity logs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Debounce search
    const timer = setTimeout(() => {
      fetchLogs();
    }, 500);
    return () => clearTimeout(timer);
  }, [searchTerm, filterUser, filterAction, filterDate, page]);

  const fetchAllLogsForExport = async () => {
    try {
      const today = new Date();
      let startDateStr = undefined;
      let endDateStr = undefined;

      if (filterDate === 'today') {
        startDateStr = today.toISOString().split('T')[0];
        endDateStr = new Date(today.setHours(23, 59, 59, 999)).toISOString();
      } else if (filterDate === 'last7days') {
        const d = new Date();
        d.setDate(d.getDate() - 7);
        startDateStr = d.toISOString();
      } else if (filterDate === 'last30days') {
        const d = new Date();
        d.setDate(d.getDate() - 30);
        startDateStr = d.toISOString();
      }

      const params = {
        searchTerm: searchTerm || undefined,
        userId: filterUser !== 'all' ? filterUser : undefined,
        actionType: filterAction !== 'all' ? filterAction : undefined,
        startDate: startDateStr,
        endDate: endDateStr,
        // For export, we typically want all data, so we might set a very large pageSize or rely on the API to handle it.
        // Assuming the API's getLogs can return all data if pageNumber/pageSize are omitted or set to max.
        // Or, if there's a dedicated export endpoint that returns structured data.
        // For now, let's assume getLogs can be called without pagination for export purposes, or we fetch all pages.
        // A more robust solution would be a dedicated API endpoint for exporting all filtered data.
        // For this example, we'll fetch the first 1000 items as a practical limit for client-side export.
        pageSize: 1000, // Adjust as needed or implement full pagination fetching
        pageNumber: 1
      };

      const result = await activityLogsApi.getLogs(params);
      if (result.isSuccess && result.data?.items) {
        return result.data.items.map((log: LogEntry) => ({
          Timestamp: new Date(log.timestamp).toLocaleString(),
          Action: log.action,
          User: log.userName,
          Details: log.details,
          'IP Address': log.ipAddress,
          Severity: log.severity,
        }));
      }
      return [];
    } catch (error) {
      console.error('Failed to fetch all activity logs for export:', error);
      toast.error('Failed to prepare data for export');
      return [];
    }
  };

  const getActionIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'vacancy': return <FileText className="h-4 w-4" />;
      case 'assessment': return <Users className="h-4 w-4" />;
      case 'interview': return <Calendar className="h-4 w-4" />;
      case 'user': return <User className="h-4 w-4" />;
      case 'system': return <Settings className="h-4 w-4" />;
      default: return <Activity className="h-4 w-4" />;
    }
  };

  const getSeverityBadge = (severity: string) => {
    switch (severity.toLowerCase()) {
      case 'high':
        return <Badge variant="destructive">High</Badge>;
      case 'medium':
        return <Badge variant="default" className="bg-orange-500 hover:bg-orange-600">Medium</Badge>;
      case 'low':
        return <Badge variant="secondary">Low</Badge>;
      default:
        return <Badge variant="outline">{severity}</Badge>;
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Activity Log</h1>
          <p className="text-muted-foreground mt-2">Track and monitor all system activities</p>
        </div>

        <ExportButton
          title="Activity Logs Report"
          fetchData={fetchAllLogsForExport} // Use fetchData prop to get data dynamically
          fileName={`ActivityLogs_${new Date().toISOString().split('T')[0]}`}
          headers={['Timestamp', 'Action', 'User', 'Details', 'IP Address', 'Severity']}
        />
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Logs</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statsData?.totalLogs || 0}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Activity</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statsData?.todayLogs || 0}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">High Priority</CardTitle>
            <AlertTriangle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{statsData?.highSeverityLogs || 0}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statsData?.uniqueUsers || 0}</div>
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
              <Label htmlFor="action-filter">Action Type</Label>
              <Select value={filterAction} onValueChange={setFilterAction}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Actions</SelectItem>
                  <SelectItem value="Vacancy">Vacancy</SelectItem>
                  <SelectItem value="Assessment">Assessment</SelectItem>
                  <SelectItem value="Interview">Interview</SelectItem>
                  <SelectItem value="User">User</SelectItem>
                  <SelectItem value="System">System</SelectItem>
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
                  <SelectItem value="all">All Time</SelectItem>
                  <SelectItem value="today">Today</SelectItem>
                  <SelectItem value="last7days">Last 7 days</SelectItem>
                  <SelectItem value="last30days">Last 30 days</SelectItem>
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
            Showing {logsData?.items?.length || 0} of {logsData?.totalCount || 0} log entries
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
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
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={6} className="h-24 text-center">
                      Loading logs...
                    </TableCell>
                  </TableRow>
                ) : logsData?.items?.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="h-24 text-center">
                      No logs found.
                    </TableCell>
                  </TableRow>
                ) : (
                  logsData?.items?.map((log: LogEntry) => (
                    <TableRow key={log.id}>
                      <TableCell className="text-sm text-muted-foreground whitespace-nowrap">
                        <div className="flex flex-col">
                          <span>{new Date(log.timestamp).toLocaleString()}</span>
                          <span className="text-xs text-muted-foreground">{log.timeAgo}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {getActionIcon(log.actionType)}
                          <span className="font-medium">{log.action}</span>
                        </div>
                      </TableCell>
                      <TableCell>{log.userName}</TableCell>
                      <TableCell className="max-w-md truncate" title={log.details}>{log.details}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {log.ipAddress}
                      </TableCell>
                      <TableCell>{getSeverityBadge(log.severity)}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          <div className="flex items-center justify-end space-x-2 py-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage(page - 1)}
              disabled={page <= 1 || loading}
            >
              Previous
            </Button>
            <div className="text-sm font-medium">Page {page} of {logsData?.totalPages || 1}</div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage(page + 1)}
              disabled={page >= (logsData?.totalPages || 1) || loading}
            >
              Next
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ActivityLog;