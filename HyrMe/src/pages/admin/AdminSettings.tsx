import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Building2, 
  Calendar, 
  Users, 
  CreditCard, 
  Shield, 
  Plus, 
  Edit, 
  Trash2,
  RefreshCw,
  CheckCircle,
  AlertTriangle,
  Package
} from 'lucide-react';

const AdminSettings: React.FC = () => {
  const [companyInfo, setCompanyInfo] = useState({
    name: 'TechCorp Solutions',
    description: 'Leading technology solutions provider',
    industry: 'Technology',
    email: 'contact@techcorp.com',
    phone: '+1 (555) 123-4567',
    address: '123 Business Street, Tech City, TC 12345'
  });

  const [subscriptionInfo] = useState({
    type: 'Professional',
    startDate: '2024-01-01',
    expirationDate: '2024-12-31',
    timeToRenew: 45,
    autoRenew: true,
    assessments: {
      total: 500,
      used: 234,
      remaining: 266,
      expiration: '2024-12-31'
    },
    interviews: {
      total: 200,
      used: 89,
      remaining: 111,
      expiration: '2024-12-31'
    },
    vacancies: {
      total: 50,
      active: 12,
      archived: 23,
      remaining: 15
    }
  });

  const [hrAccounts, setHrAccounts] = useState([
    {
      id: '1',
      name: 'Ahmed Hassan',
      email: 'ahmed.hassan@techcorp.com',
      role: 'Senior HR Manager',
      status: 'Active'
    },
    {
      id: '2',
      name: 'Sarah Ali',
      email: 'sarah.ali@techcorp.com',
      role: 'HR Specialist',
      status: 'Active'
    },
    {
      id: '3',
      name: 'Mohamed Nasser',
      email: 'mohamed.nasser@techcorp.com',
      role: 'Recruiter',
      status: 'Suspended'
    }
  ]);

  const [newHrAccount, setNewHrAccount] = useState({
    name: '',
    email: '',
    role: ''
  });

  const handleCompanyInfoChange = (field: string, value: string) => {
    setCompanyInfo(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleNewHrAccountChange = (field: string, value: string) => {
    setNewHrAccount(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const addHrAccount = () => {
    if (newHrAccount.name && newHrAccount.email && newHrAccount.role) {
      const account = {
        id: Date.now().toString(),
        ...newHrAccount,
        status: 'Active'
      };
      setHrAccounts(prev => [...prev, account]);
      setNewHrAccount({ name: '', email: '', role: '' });
    }
  };

  const updateHrAccountStatus = (id: string, status: string) => {
    setHrAccounts(prev => 
      prev.map(account => 
        account.id === id ? { ...account, status } : account
      )
    );
  };

  const deleteHrAccount = (id: string) => {
    setHrAccounts(prev => prev.filter(account => account.id !== id));
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Active': return 'text-success';
      case 'Suspended': return 'text-warning';
      default: return 'text-muted-foreground';
    }
  };

  const getUsageColor = (percentage: number) => {
    if (percentage >= 90) return 'text-destructive';
    if (percentage >= 70) return 'text-warning';
    return 'text-success';
  };

  return (
    <div className="min-h-screen bg-background">
      <title>Admin Settings | Hyrme Admin</title>
      <meta name="description" content="Manage company settings, subscription, and HR team accounts." />

      <main className="max-w-6xl mx-auto px-6 py-8">
        {/* Header */}
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Settings</h1>
          <p className="text-muted-foreground">Manage your company profile, subscription, and team access</p>
        </header>

        <Tabs defaultValue="company" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="company">Company & Subscription</TabsTrigger>
            <TabsTrigger value="team">HR Team Management</TabsTrigger>
            <TabsTrigger value="security">Security & Privacy</TabsTrigger>
          </TabsList>

          {/* Company & Subscription Tab */}
          <TabsContent value="company" className="space-y-6">
            
            {/* Company Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building2 className="h-5 w-5" />
                  Company Information
                </CardTitle>
                <CardDescription>Update your company profile and contact details</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="companyName">Company Name</Label>
                      <Input
                        id="companyName"
                        value={companyInfo.name}
                        onChange={(e) => handleCompanyInfoChange('name', e.target.value)}
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="industry">Industry</Label>
                      <Input
                        id="industry"
                        value={companyInfo.industry}
                        onChange={(e) => handleCompanyInfoChange('industry', e.target.value)}
                      />
                    </div>

                    <div>
                      <Label htmlFor="email">Contact Email</Label>
                      <Input
                        id="email"
                        type="email"
                        value={companyInfo.email}
                        onChange={(e) => handleCompanyInfoChange('email', e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="description">Description</Label>
                      <Textarea
                        id="description"
                        value={companyInfo.description}
                        onChange={(e) => handleCompanyInfoChange('description', e.target.value)}
                        rows={3}
                      />
                    </div>

                    <div>
                      <Label htmlFor="phone">Phone Number</Label>
                      <Input
                        id="phone"
                        value={companyInfo.phone}
                        onChange={(e) => handleCompanyInfoChange('phone', e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="md:col-span-2">
                    <Label htmlFor="address">Address</Label>
                    <Textarea
                      id="address"
                      value={companyInfo.address}
                      onChange={(e) => handleCompanyInfoChange('address', e.target.value)}
                      rows={2}
                    />
                  </div>
                </div>

                <div className="flex justify-end mt-6">
                  <Button className="bg-gradient-primary">
                    Save Company Info
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Subscription Overview */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5" />
                  Subscription Overview
                </CardTitle>
                <CardDescription>Monitor your subscription status and usage</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* Subscription Details */}
                  <div className="space-y-4">
                    <div className="flex justify-between items-center p-4 border rounded-lg">
                      <div>
                        <p className="font-medium">Subscription Type</p>
                        <p className="text-sm text-muted-foreground">Current plan</p>
                      </div>
                      <Badge variant="default" className="bg-gradient-primary">
                        {subscriptionInfo.type}
                      </Badge>
                    </div>

                    <div className="flex justify-between items-center p-4 border rounded-lg">
                      <div>
                        <p className="font-medium">Renewal Date</p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(subscriptionInfo.expirationDate).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-primary">{subscriptionInfo.timeToRenew} days</p>
                        <p className="text-xs text-muted-foreground">remaining</p>
                      </div>
                    </div>

                    <div className="flex justify-between items-center p-4 border rounded-lg">
                      <div>
                        <p className="font-medium">Auto-Renewal</p>
                        <p className="text-sm text-muted-foreground">Automatic billing</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-success" />
                        <span className="text-sm text-success">Enabled</span>
                      </div>
                    </div>
                  </div>

                  {/* Usage Statistics */}
                  <div className="space-y-4">
                    <h4 className="font-semibold">Usage Statistics</h4>
                    
                    {/* Assessments */}
                    <div className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium">Assessments</span>
                        <Button variant="outline" size="sm">
                          <Package className="h-4 w-4 mr-1" />
                          Increase Package
                        </Button>
                      </div>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Used: {subscriptionInfo.assessments.used}</span>
                          <span>Remaining: <strong className={getUsageColor((subscriptionInfo.assessments.used / subscriptionInfo.assessments.total) * 100)}>
                            {subscriptionInfo.assessments.remaining}
                          </strong></span>
                        </div>
                        <div className="w-full bg-muted rounded-full h-2">
                          <div 
                            className="bg-primary h-2 rounded-full transition-all"
                            style={{ width: `${(subscriptionInfo.assessments.used / subscriptionInfo.assessments.total) * 100}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Interviews */}
                    <div className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium">Interviews</span>
                        <Button variant="outline" size="sm">
                          <Package className="h-4 w-4 mr-1" />
                          Increase Package
                        </Button>
                      </div>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Used: {subscriptionInfo.interviews.used}</span>
                          <span>Remaining: <strong className={getUsageColor((subscriptionInfo.interviews.used / subscriptionInfo.interviews.total) * 100)}>
                            {subscriptionInfo.interviews.remaining}
                          </strong></span>
                        </div>
                        <div className="w-full bg-muted rounded-full h-2">
                          <div 
                            className="bg-secondary h-2 rounded-full transition-all"
                            style={{ width: `${(subscriptionInfo.interviews.used / subscriptionInfo.interviews.total) * 100}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Vacancies */}
                    <div className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium">Vacancies</span>
                      </div>
                      <div className="grid grid-cols-3 gap-2 text-center">
                        <div className="p-2 bg-muted rounded">
                          <div className="font-bold text-primary">{subscriptionInfo.vacancies.active}</div>
                          <div className="text-xs text-muted-foreground">Active</div>
                        </div>
                        <div className="p-2 bg-muted rounded">
                          <div className="font-bold">{subscriptionInfo.vacancies.archived}</div>
                          <div className="text-xs text-muted-foreground">Archived</div>
                        </div>
                        <div className="p-2 bg-muted rounded">
                          <div className="font-bold text-success">{subscriptionInfo.vacancies.remaining}</div>
                          <div className="text-xs text-muted-foreground">Remaining</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <Separator className="my-6" />

                <div className="flex gap-4">
                  <Button variant="outline">
                    View Billing History
                  </Button>
                  <Button variant="outline">
                    Upgrade Plan
                  </Button>
                  <Button variant="outline" className="text-destructive">
                    Cancel Subscription
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* HR Team Management Tab */}
          <TabsContent value="team" className="space-y-6">
            
            {/* Add New HR Account */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Plus className="h-5 w-5" />
                  Add New HR Account
                </CardTitle>
                <CardDescription>Grant access to new team members</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  <div>
                    <Label htmlFor="newName">Full Name</Label>
                    <Input
                      id="newName"
                      placeholder="Enter full name"
                      value={newHrAccount.name}
                      onChange={(e) => handleNewHrAccountChange('name', e.target.value)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="newEmail">Email Address</Label>
                    <Input
                      id="newEmail"
                      type="email"
                      placeholder="Enter email address"
                      value={newHrAccount.email}
                      onChange={(e) => handleNewHrAccountChange('email', e.target.value)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="newRole">Role</Label>
                    <Input
                      id="newRole"
                      placeholder="e.g., HR Manager, Recruiter"
                      value={newHrAccount.role}
                      onChange={(e) => handleNewHrAccountChange('role', e.target.value)}
                    />
                  </div>
                </div>
                <Button 
                  onClick={addHrAccount}
                  disabled={!newHrAccount.name || !newHrAccount.email || !newHrAccount.role}
                  className="bg-gradient-primary"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add HR Account
                </Button>
              </CardContent>
            </Card>

            {/* HR Accounts List */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  HR Team Members ({hrAccounts.length})
                </CardTitle>
                <CardDescription>Manage access for your HR team</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {hrAccounts.map((account) => (
                    <div key={account.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-1">
                          <h4 className="font-semibold">{account.name}</h4>
                          <Badge 
                            variant={account.status === 'Active' ? 'default' : 'secondary'}
                            className={account.status === 'Active' ? '' : 'bg-warning text-warning-foreground'}
                          >
                            {account.status}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">{account.email}</p>
                        <p className="text-sm text-muted-foreground">{account.role}</p>
                      </div>

                      <div className="flex gap-2">
                        <Button variant="outline" size="sm">
                          <Edit className="h-4 w-4 mr-1" />
                          Edit
                        </Button>
                        
                        {account.status === 'Active' ? (
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => updateHrAccountStatus(account.id, 'Suspended')}
                          >
                            Suspend
                          </Button>
                        ) : (
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => updateHrAccountStatus(account.id, 'Active')}
                          >
                            Activate
                          </Button>
                        )}

                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => deleteHrAccount(account.id)}
                          className="text-destructive"
                        >
                          <Trash2 className="h-4 w-4 mr-1" />
                          Delete
                        </Button>

                        <Button variant="outline" size="sm">
                          <RefreshCw className="h-4 w-4 mr-1" />
                          Reset Password
                        </Button>
                      </div>
                    </div>
                  ))}

                  {hrAccounts.length === 0 && (
                    <div className="text-center py-8">
                      <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">No HR accounts created yet</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Security & Privacy Tab */}
          <TabsContent value="security" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  Security Settings
                </CardTitle>
                <CardDescription>Configure security and privacy preferences</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <p className="font-medium">Two-Factor Authentication</p>
                    <p className="text-sm text-muted-foreground">Add an extra layer of security to admin accounts</p>
                  </div>
                  <Switch defaultChecked />
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <p className="font-medium">Data Encryption</p>
                    <p className="text-sm text-muted-foreground">Encrypt sensitive candidate data</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-success" />
                    <span className="text-sm text-success">Enabled</span>
                  </div>
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <p className="font-medium">Audit Logging</p>
                    <p className="text-sm text-muted-foreground">Track all admin activities and changes</p>
                  </div>
                  <Switch defaultChecked />
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <p className="font-medium">Automatic Backups</p>
                    <p className="text-sm text-muted-foreground">Daily backups of all recruitment data</p>
                  </div>
                  <Switch defaultChecked />
                </div>

                <Separator />

                <div className="space-y-4">
                  <h4 className="font-semibold">Data Management</h4>
                  
                  <div className="flex gap-4">
                    <Button variant="outline">
                      Export All Data
                    </Button>
                    <Button variant="outline">
                      View Security Logs
                    </Button>
                    <Button variant="outline" className="text-destructive">
                      Delete All Data
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default AdminSettings;