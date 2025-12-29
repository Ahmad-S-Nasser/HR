import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { User, Bell, Shield, Globe, Briefcase, Trash2, Download, HelpCircle, AlertTriangle, Lock, Smartphone } from 'lucide-react';

const Settings: React.FC = () => {
  const [notifications, setNotifications] = useState({
    assessments: true,
    interviews: true,
    jobSuggestions: false,
    applicationUpdates: true,
    emailNotifications: true,
    smsNotifications: false,
    inAppNotifications: true
  });

  const [privacy, setPrivacy] = useState({
    profileVisible: true,
    shareWithThirdParty: false,
    allowRecruiterContact: true
  });

  const [preferences, setPreferences] = useState({
    language: 'en',
    timezone: 'America/New_York',
    jobTypes: ['full-time', 'remote'],
    preferredDepartments: ['engineering', 'product'],
    salaryRange: { min: 80000, max: 150000 }
  });

  return (
    <div className="min-h-screen bg-background">
      {/* SEO Meta Tags */}
      <title>Account Settings | Manage Your Preferences and Privacy</title>
      <meta 
        name="description" 
        content="Manage your account settings, notification preferences, privacy controls, and application preferences." 
      />
      
      {/* Header */}
      <header className="bg-gradient-hero border-b border-border/50">
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-primary-foreground/20 flex items-center justify-center">
              <User className="w-6 h-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-primary-foreground">Settings</h1>
              <p className="text-lg text-primary-foreground/80">Manage your account and preferences</p>
            </div>
          </div>
        </div>
      </header>

      {/* Settings Content */}
      <section className="max-w-7xl mx-auto px-6 py-8">
        <Tabs defaultValue="account" className="space-y-6">
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="account">Account</TabsTrigger>
            <TabsTrigger value="notifications">Notifications</TabsTrigger>
            <TabsTrigger value="privacy">Privacy</TabsTrigger>
            <TabsTrigger value="preferences">Preferences</TabsTrigger>
            <TabsTrigger value="applications">Applications</TabsTrigger>
            <TabsTrigger value="support">Support</TabsTrigger>
          </TabsList>

          {/* Account Information */}
          <TabsContent value="account" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <User className="w-5 h-5" />
                  Account Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address</Label>
                    <Input id="email" type="email" defaultValue="john.doe@example.com" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input id="phone" type="tel" defaultValue="+1 (555) 123-4567" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="firstName">First Name</Label>
                    <Input id="firstName" defaultValue="John" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lastName">Last Name</Label>
                    <Input id="lastName" defaultValue="Doe" />
                  </div>
                </div>
                
                <Separator />
                
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Security</h3>
                  <div className="space-y-4">
                    <Button variant="outline" className="w-full sm:w-auto">
                      <Lock className="w-4 h-4 mr-2" />
                      Change Password
                    </Button>
                    
                    <div className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="space-y-1">
                        <p className="font-medium">Two-Factor Authentication</p>
                        <p className="text-sm text-muted-foreground">Add an extra layer of security to your account</p>
                      </div>
                      <Switch />
                    </div>
                    
                    <div className="space-y-2">
                      <p className="font-medium">Active Sessions</p>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                          <div className="flex items-center gap-3">
                            <Smartphone className="w-4 h-4 text-muted-foreground" />
                            <div>
                              <p className="text-sm font-medium">Current Device</p>
                              <p className="text-xs text-muted-foreground">Chrome on Windows • New York, US</p>
                            </div>
                          </div>
                          <Badge variant="secondary">Active</Badge>
                        </div>
                      </div>
                      <Button variant="destructive" size="sm">
                        Logout from All Devices
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Notification Preferences */}
          <TabsContent value="notifications" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <Bell className="w-5 h-5" />
                  Notification Preferences
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Notification Types</h3>
                  <div className="space-y-4">
                    {[
                      { key: 'assessments', label: 'Assessment Invitations', description: 'Get notified when you receive new assessment invitations' },
                      { key: 'interviews', label: 'Interview Updates', description: 'Notifications about interview scheduling and changes' },
                      { key: 'jobSuggestions', label: 'Job Suggestions', description: 'Receive personalized job recommendations' },
                      { key: 'applicationUpdates', label: 'Application Status Changes', description: 'Updates on your job application status' }
                    ].map((item) => (
                      <div key={item.key} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="space-y-1">
                          <p className="font-medium">{item.label}</p>
                          <p className="text-sm text-muted-foreground">{item.description}</p>
                        </div>
                        <Switch 
                          checked={notifications[item.key as keyof typeof notifications]}
                          onCheckedChange={(checked) => 
                            setNotifications(prev => ({ ...prev, [item.key]: checked }))
                          }
                        />
                      </div>
                    ))}
                  </div>
                </div>
                
                <Separator />
                
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Delivery Methods</h3>
                  <div className="space-y-4">
                    {[
                      { key: 'emailNotifications', label: 'Email Notifications', description: 'Receive notifications via email' },
                      { key: 'smsNotifications', label: 'SMS Notifications', description: 'Get text message alerts for urgent updates' },
                      { key: 'inAppNotifications', label: 'In-App Notifications', description: 'Show notifications within the application' }
                    ].map((item) => (
                      <div key={item.key} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="space-y-1">
                          <p className="font-medium">{item.label}</p>
                          <p className="text-sm text-muted-foreground">{item.description}</p>
                        </div>
                        <Switch 
                          checked={notifications[item.key as keyof typeof notifications]}
                          onCheckedChange={(checked) => 
                            setNotifications(prev => ({ ...prev, [item.key]: checked }))
                          }
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Privacy & Security */}
          <TabsContent value="privacy" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <Shield className="w-5 h-5" />
                  Privacy & Security
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Data Sharing Preferences</h3>
                  <div className="space-y-4">
                    {[
                      { 
                        key: 'profileVisible', 
                        label: 'Allow recruiters to view profile', 
                        description: 'Make your profile visible to recruiters and hiring managers' 
                      },
                      { 
                        key: 'shareWithThirdParty', 
                        label: 'Share CV with third-party platforms', 
                        description: 'Allow your CV to be shared with partner job platforms' 
                      },
                      { 
                        key: 'allowRecruiterContact', 
                        label: 'Allow direct recruiter contact', 
                        description: 'Let recruiters contact you directly about opportunities' 
                      }
                    ].map((item) => (
                      <div key={item.key} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="space-y-1">
                          <p className="font-medium">{item.label}</p>
                          <p className="text-sm text-muted-foreground">{item.description}</p>
                        </div>
                        <Switch 
                          checked={privacy[item.key as keyof typeof privacy]}
                          onCheckedChange={(checked) => 
                            setPrivacy(prev => ({ ...prev, [item.key]: checked }))
                          }
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Language & Region */}
          <TabsContent value="preferences" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <Globe className="w-5 h-5" />
                  Language & Region
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="language">Preferred Language</Label>
                    <Select defaultValue={preferences.language}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="en">English</SelectItem>
                        <SelectItem value="ar">العربية</SelectItem>
                        <SelectItem value="fr">Français</SelectItem>
                        <SelectItem value="es">Español</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="timezone">Time Zone</Label>
                    <Select defaultValue={preferences.timezone}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="America/New_York">Eastern Time (ET)</SelectItem>
                        <SelectItem value="America/Chicago">Central Time (CT)</SelectItem>
                        <SelectItem value="America/Denver">Mountain Time (MT)</SelectItem>
                        <SelectItem value="America/Los_Angeles">Pacific Time (PT)</SelectItem>
                        <SelectItem value="Europe/London">GMT</SelectItem>
                        <SelectItem value="Asia/Dubai">GST</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Application Preferences */}
          <TabsContent value="applications" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <Briefcase className="w-5 h-5" />
                  Application Preferences
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Job Types</Label>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                      {['Full-time', 'Part-time', 'Contract', 'Remote'].map((type) => (
                        <div key={type} className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            id={type.toLowerCase().replace('-', '')}
                            className="rounded border-gray-300"
                            defaultChecked={type === 'Full-time' || type === 'Remote'}
                          />
                          <Label htmlFor={type.toLowerCase().replace('-', '')} className="text-sm">
                            {type}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Preferred Departments</Label>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                      {['Engineering', 'Product', 'Design', 'Marketing', 'Sales', 'Data Science'].map((dept) => (
                        <div key={dept} className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            id={dept.toLowerCase().replace(' ', '')}
                            className="rounded border-gray-300"
                            defaultChecked={dept === 'Engineering' || dept === 'Product'}
                          />
                          <Label htmlFor={dept.toLowerCase().replace(' ', '')} className="text-sm">
                            {dept}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Salary Expectations (USD)</Label>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <Label htmlFor="minSalary" className="text-sm text-muted-foreground">Minimum</Label>
                        <Input id="minSalary" type="number" defaultValue="80000" />
                      </div>
                      <div className="space-y-1">
                        <Label htmlFor="maxSalary" className="text-sm text-muted-foreground">Maximum</Label>
                        <Input id="maxSalary" type="number" defaultValue="150000" />
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Support & Help */}
          <TabsContent value="support" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-3">
                    <HelpCircle className="w-5 h-5" />
                    Support & Help
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Button variant="outline" className="w-full justify-start">
                    <HelpCircle className="w-4 h-4 mr-2" />
                    Help Center
                  </Button>
                  <Button variant="outline" className="w-full justify-start">
                    Contact Support
                  </Button>
                  <Button variant="outline" className="w-full justify-start">
                    Frequently Asked Questions
                  </Button>
                  <Button variant="outline" className="w-full justify-start">
                    <Download className="w-4 h-4 mr-2" />
                    Download My Data
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-3 text-destructive">
                    <AlertTriangle className="w-5 h-5" />
                    Account Actions
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Alert className="border-destructive/50 bg-destructive/10">
                    <AlertDescription className="text-destructive">
                      These actions are permanent and cannot be undone.
                    </AlertDescription>
                  </Alert>
                  
                  <Button variant="outline" className="w-full justify-start">
                    Deactivate Account
                  </Button>
                  
                  <Button variant="destructive" className="w-full justify-start">
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete My Account
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>

        {/* Save Changes */}
        <div className="flex justify-end pt-6 border-t border-border/50">
          <div className="flex gap-3">
            <Button variant="outline">Cancel</Button>
            <Button>Save Changes</Button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Settings;