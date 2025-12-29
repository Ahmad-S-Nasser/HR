import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Package, 
  TrendingUp, 
  Calendar, 
  CreditCard, 
  Download, 
  Plus, 
  Clock,
  FileText,
  Users,
  MessageSquare
} from 'lucide-react';

const PackageSubscription: React.FC = () => {
  const [currentPlan] = useState({
    name: 'Professional',
    status: 'Active',
    renewalDate: '2025-03-15',
    price: '$299/month',
    vacancies: { used: 12, total: 50 },
    assessments: { used: 45, total: 100 },
    interviews: { used: 28, total: 75 }
  });

  const [paymentHistory] = useState([
    {
      id: '1',
      date: '2024-02-15',
      description: 'Professional Plan - Monthly',
      amount: '$299.00',
      status: 'Paid',
      invoiceId: 'INV-2024-002'
    },
    {
      id: '2',
      date: '2024-01-15',
      description: 'Professional Plan - Monthly',
      amount: '$299.00',
      status: 'Paid',
      invoiceId: 'INV-2024-001'
    },
    {
      id: '3',
      date: '2023-12-15',
      description: 'Additional Vacancies (10)',
      amount: '$50.00',
      status: 'Paid',
      invoiceId: 'INV-2023-125'
    },
    {
      id: '4',
      date: '2023-12-15',
      description: 'Professional Plan - Monthly',
      amount: '$299.00',
      status: 'Paid',
      invoiceId: 'INV-2023-124'
    }
  ]);

  const [addOns] = useState([
    {
      name: 'Extra Vacancies',
      description: '10 additional vacancy slots',
      price: '$5 per vacancy',
      current: 0,
      icon: FileText
    },
    {
      name: 'Premium Assessments',
      description: '25 additional assessment credits',
      price: '$2 per assessment',
      current: 0,
      icon: Users
    },
    {
      name: 'Video Interviews',
      description: '10 additional interview slots',
      price: '$3 per interview',
      current: 0,
      icon: MessageSquare
    }
  ]);

  const getUsagePercentage = (used: number, total: number) => {
    return Math.round((used / total) * 100);
  };

  const getUsageColor = (percentage: number) => {
    if (percentage >= 90) return 'text-destructive';
    if (percentage >= 75) return 'text-warning';
    return 'text-success';
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Paid':
        return <Badge variant="default" className="bg-success text-success-foreground">Paid</Badge>;
      case 'Pending':
        return <Badge variant="default" className="bg-warning text-warning-foreground">Pending</Badge>;
      case 'Failed':
        return <Badge variant="destructive">Failed</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Package & Subscription</h1>
        <p className="text-muted-foreground mt-2">Manage your subscription and usage limits</p>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Plan Overview</TabsTrigger>
          <TabsTrigger value="usage">Usage Tracker</TabsTrigger>
          <TabsTrigger value="addons">Add-ons</TabsTrigger>
          <TabsTrigger value="billing">Billing History</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Current Plan */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5" />
                Current Plan
              </CardTitle>
              <CardDescription>
                Your active subscription details
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">Plan Name</span>
                    <Badge variant="default" className="bg-primary text-primary-foreground">
                      {currentPlan.name}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-medium">Status</span>
                    <Badge variant="default" className="bg-success text-success-foreground">
                      {currentPlan.status}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-medium">Monthly Price</span>
                    <span className="font-medium">{currentPlan.price}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-medium">Next Renewal</span>
                    <span className="text-sm text-muted-foreground flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      {currentPlan.renewalDate}
                    </span>
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="font-medium">Plan Includes</h4>
                  <ul className="space-y-2 text-sm">
                    <li className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-primary rounded-full" />
                      Up to {currentPlan.vacancies.total} active vacancies
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-primary rounded-full" />
                      {currentPlan.assessments.total} assessment credits per month
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-primary rounded-full" />
                      {currentPlan.interviews.total} interview slots per month
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-primary rounded-full" />
                      Advanced analytics and reporting
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-primary rounded-full" />
                      Priority customer support
                    </li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <div className="grid gap-4 md:grid-cols-3">
            <Button variant="outline" className="h-auto p-4 flex flex-col gap-2">
              <TrendingUp className="h-5 w-5" />
              <span>Upgrade Plan</span>
            </Button>
            <Button variant="outline" className="h-auto p-4 flex flex-col gap-2">
              <CreditCard className="h-5 w-5" />
              <span>Update Payment</span>
            </Button>
            <Button variant="outline" className="h-auto p-4 flex flex-col gap-2">
              <Clock className="h-5 w-5" />
              <span>Billing Settings</span>
            </Button>
          </div>
        </TabsContent>

        <TabsContent value="usage" className="space-y-6">
          {/* Usage Statistics */}
          <div className="grid gap-6 md:grid-cols-3">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Vacancies</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-bold">{currentPlan.vacancies.used}</span>
                    <span className="text-sm text-muted-foreground">of {currentPlan.vacancies.total}</span>
                  </div>
                  <Progress 
                    value={getUsagePercentage(currentPlan.vacancies.used, currentPlan.vacancies.total)} 
                    className="h-2"
                  />
                  <p className={`text-sm font-medium ${getUsageColor(getUsagePercentage(currentPlan.vacancies.used, currentPlan.vacancies.total))}`}>
                    {getUsagePercentage(currentPlan.vacancies.used, currentPlan.vacancies.total)}% used
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Assessments</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-bold">{currentPlan.assessments.used}</span>
                    <span className="text-sm text-muted-foreground">of {currentPlan.assessments.total}</span>
                  </div>
                  <Progress 
                    value={getUsagePercentage(currentPlan.assessments.used, currentPlan.assessments.total)} 
                    className="h-2"
                  />
                  <p className={`text-sm font-medium ${getUsageColor(getUsagePercentage(currentPlan.assessments.used, currentPlan.assessments.total))}`}>
                    {getUsagePercentage(currentPlan.assessments.used, currentPlan.assessments.total)}% used
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Interviews</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-bold">{currentPlan.interviews.used}</span>
                    <span className="text-sm text-muted-foreground">of {currentPlan.interviews.total}</span>
                  </div>
                  <Progress 
                    value={getUsagePercentage(currentPlan.interviews.used, currentPlan.interviews.total)} 
                    className="h-2"
                  />
                  <p className={`text-sm font-medium ${getUsageColor(getUsagePercentage(currentPlan.interviews.used, currentPlan.interviews.total))}`}>
                    {getUsagePercentage(currentPlan.interviews.used, currentPlan.interviews.total)}% used
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Usage Reset Info */}
          <Card>
            <CardHeader>
              <CardTitle>Usage Reset</CardTitle>
              <CardDescription>
                Your monthly limits will reset on your next billing date
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 text-sm">
                <Calendar className="h-4 w-4" />
                <span>Next reset: {currentPlan.renewalDate}</span>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="addons" className="space-y-6">
          {/* Available Add-ons */}
          <div className="grid gap-4 md:grid-cols-3">
            {addOns.map((addon, index) => (
              <Card key={index}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <addon.icon className="h-5 w-5" />
                    {addon.name}
                  </CardTitle>
                  <CardDescription>{addon.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-2xl font-bold text-primary">{addon.price}</div>
                  {addon.current > 0 && (
                    <div className="text-sm text-muted-foreground">
                      Current: {addon.current} active
                    </div>
                  )}
                  <Button className="w-full">
                    <Plus className="h-4 w-4 mr-2" />
                    Purchase Add-on
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="billing" className="space-y-6">
          {/* Payment History */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Payment History</CardTitle>
                <CardDescription>
                  View your billing history and download invoices
                </CardDescription>
              </div>
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export All
              </Button>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Invoice</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paymentHistory.map((payment) => (
                    <TableRow key={payment.id}>
                      <TableCell>{payment.date}</TableCell>
                      <TableCell>{payment.description}</TableCell>
                      <TableCell className="font-medium">{payment.amount}</TableCell>
                      <TableCell>{getStatusBadge(payment.status)}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {payment.invoiceId}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm">
                          <Download className="h-4 w-4 mr-2" />
                          Download
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default PackageSubscription;