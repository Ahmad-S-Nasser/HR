import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Users, Plus, MoreHorizontal, UserCheck, UserX, RotateCcw, Trash2, Mail } from 'lucide-react';
import { isValidEmail, cn } from '@/lib/utils';

interface HRAccount {
  id: string;
  name: string;
  email: string;
  role: string;
  status: 'Active' | 'Suspended';
  lastLogin: string;
  createdDate: string;
}

const HRAccountManagement: React.FC = () => {
  const [hrAccounts, setHrAccounts] = useState<HRAccount[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const result = await import('@/services/api/companiesApi').then(m => m.companiesApi.getCompanyUsers('HR'));
      if (result && result.isSuccess && Array.isArray(result.data)) {
        setHrAccounts(result.data.map((u: any) => ({
          id: u.id,
          name: u.name,
          email: u.email,
          role: u.roles && u.roles.length > 0 ? u.roles[0] : 'Member',
          status: 'Active', // Default for now
          lastLogin: 'N/A',
          createdDate: 'N/A' // Need to map this from API
        })));
      }
    } catch (error) {
      console.error("Failed to fetch users", error);
    } finally {
      setLoading(false);
    }
  };

  const [newHrAccount, setNewHrAccount] = useState({
    name: '',
    email: '',
    role: ''
  });

  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [validationErrors, setValidationErrors] = useState<{ email?: string }>({});

  const handleAddHrAccount = async () => {
    if (!isValidEmail(newHrAccount.email)) {
      setValidationErrors({ email: "Please enter a valid email address." });
      return;
    }
    setValidationErrors({});

    if (newHrAccount.name && newHrAccount.email && newHrAccount.role) {
      try {
        await import('@/services/api/companiesApi').then(m => m.companiesApi.inviteUser({
          email: newHrAccount.email,
          name: newHrAccount.name,
          role: newHrAccount.role
        }));

        toast.success("User invited successfully");

        // Refresh list
        fetchUsers();
        setNewHrAccount({ name: '', email: '', role: '' });
        setIsAddDialogOpen(false);
      } catch (error) {
        toast.error("Failed to invite user");
        console.error(error);
      }
    }
  };

  const updateAccountStatus = (id: string, newStatus: 'Active' | 'Suspended') => {
    setHrAccounts(hrAccounts.map(account =>
      account.id === id ? { ...account, status: newStatus } : account
    ));
  };

  const deleteAccount = (id: string) => {
    setHrAccounts(hrAccounts.filter(account => account.id !== id));
  };

  const getStatusBadge = (status: string) => {
    return status === 'Active'
      ? <Badge variant="default" className="bg-success text-success-foreground">Active</Badge>
      : <Badge variant="destructive">Suspended</Badge>;
  };

  const activeAccountsCount = hrAccounts.filter(acc => acc.status === 'Active').length;
  const suspendedAccountsCount = hrAccounts.filter(acc => acc.status === 'Suspended').length;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">HR Account Management</h1>
          <p className="text-muted-foreground mt-2">Manage HR team members and their access</p>
        </div>

        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add HR Account
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New HR Account</DialogTitle>
              <DialogDescription>
                Create a new HR account with access to the company portal
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  value={newHrAccount.name}
                  onChange={(e) => setNewHrAccount({ ...newHrAccount, name: e.target.value })}
                  placeholder="Enter full name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  className={cn(validationErrors.email && "border-destructive focus-visible:ring-destructive")}
                  value={newHrAccount.email}
                  onChange={(e) => {
                    setNewHrAccount({ ...newHrAccount, email: e.target.value });
                    if (validationErrors.email) setValidationErrors({});
                  }}
                  placeholder="Enter email address"
                />
                {validationErrors.email && <p className="text-xs text-destructive mt-1">{validationErrors.email}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="role">Role</Label>
                <Select value={newHrAccount.role} onValueChange={(value) => setNewHrAccount({ ...newHrAccount, role: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="HR Manager">HR Manager</SelectItem>
                    <SelectItem value="Senior Recruiter">Senior Recruiter</SelectItem>
                    <SelectItem value="Recruiter">Recruiter</SelectItem>
                    <SelectItem value="HR Assistant">HR Assistant</SelectItem>
                    <SelectItem value="Talent Acquisition Specialist">Talent Acquisition Specialist</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleAddHrAccount}>Create Account</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total HR Accounts</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{hrAccounts.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Accounts</CardTitle>
            <UserCheck className="h-4 w-4 text-success" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-success">{activeAccountsCount}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Suspended Accounts</CardTitle>
            <UserX className="h-4 w-4 text-warning" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-warning">{suspendedAccountsCount}</div>
          </CardContent>
        </Card>
      </div>

      {/* HR Accounts Table */}
      <Card>
        <CardHeader>
          <CardTitle>HR Team Members</CardTitle>
          <CardDescription>
            Manage HR accounts and their permissions
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Last Login</TableHead>
                <TableHead>Created</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {hrAccounts.map((account) => (
                <TableRow key={account.id}>
                  <TableCell className="font-medium">{account.name}</TableCell>
                  <TableCell>{account.email}</TableCell>
                  <TableCell>{account.role}</TableCell>
                  <TableCell>{getStatusBadge(account.status)}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{account.lastLogin}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{account.createdDate}</TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>
                          <Mail className="h-4 w-4 mr-2" />
                          Send Email
                        </DropdownMenuItem>
                        {account.status === 'Active' ? (
                          <DropdownMenuItem onClick={() => updateAccountStatus(account.id, 'Suspended')}>
                            <UserX className="h-4 w-4 mr-2" />
                            Suspend Account
                          </DropdownMenuItem>
                        ) : (
                          <DropdownMenuItem onClick={() => updateAccountStatus(account.id, 'Active')}>
                            <UserCheck className="h-4 w-4 mr-2" />
                            Activate Account
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuItem>
                          <RotateCcw className="h-4 w-4 mr-2" />
                          Reset Password
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => deleteAccount(account.id)}
                          className="text-destructive"
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Delete Account
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default HRAccountManagement;