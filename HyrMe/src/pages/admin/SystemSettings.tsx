import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Settings,
  Palette,
  Bell,
  FileText,
  Key,
  Shield,
  Upload,
  Eye,
  Smartphone,
  Globe,
  Loader2,
  CheckCircle,
  RotateCcw,
  Save
} from 'lucide-react';
import { settingsApi } from '@/services/api/settingsApi';
import { useToast } from '@/components/ui/use-toast';
import { SystemSetting } from '@/services/api/types';

const SystemSettings: React.FC = () => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);

  const [settings, setSettings] = useState<SystemSetting>({
    primaryColor: '#7F00FF',
    secondaryColor: '#00C2FF',
    logoUrl: '/lovable-upload/00fdb391-732a-47d0-b1aa-cf4f4ec6c384.png',
    companyName: 'TechCorp Industries',
    emailNotificationsEnabled: true,
    smsNotificationsEnabled: false,
    inAppNotificationsEnabled: true,
    weeklyReportsEnabled: true,
    applicationAlertsEnabled: true,
    systemUpdatesEnabled: false,
    autoPublishVacancies: false,
    defaultVacancyDuration: 30,
    maxApplicationsPerJob: 100,
    requireAssessment: true,
    allowRemoteWork: true,
    autoArchiveExpired: true,
    dataRetentionPeriod: 24,
    anonymizeData: true,
    shareAnalytics: false,
    allowDataExport: true,
    gdprCompliance: true,
    auditLogging: true
  });

  const [apiKeys, setApiKeys] = useState([
    { id: '1', name: 'LinkedIn Integration', key: 'ln_***********3f2a', status: 'Active', lastUsed: '2024-03-10' },
    { id: '2', name: 'Email Service', key: 'es_***********9b1c', status: 'Active', lastUsed: '2024-03-10' },
    { id: '3', name: 'Analytics API', key: 'aa_***********7d8e', status: 'Inactive', lastUsed: '2024-02-15' }
  ]);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const response = await settingsApi.getSystemSettings();
      if (response.isSuccess && response.data) {
        setSettings(response.data);
      }
    } catch (error) {
      console.error("Error fetching system settings:", error);
      toast({
        title: "Error",
        description: "Failed to load system settings.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field: keyof SystemSetting, value: any) => {
    setSettings(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const response = await settingsApi.updateSystemSettings(settings);
      if (response.isSuccess) {
        toast({
          title: "Settings Saved",
          description: "System settings have been updated successfully.",
        });
      } else {
        toast({
          title: "Save Failed",
          description: response.errors?.[0] || "Could not save changes.",
          variant: "destructive"
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "An unexpected error occurred while saving.",
        variant: "destructive"
      });
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    if (!confirm("Are you sure you want to reset all settings to defaults?")) return;

    setResetting(true);
    try {
      // For reset, we just send default values (newly initialized object without ID)
      const defaultSettings: SystemSetting = {
        primaryColor: '#7F00FF',
        secondaryColor: '#00C2FF',
        logoUrl: '',
        companyName: 'HyrMe AI',
        emailNotificationsEnabled: true,
        smsNotificationsEnabled: false,
        inAppNotificationsEnabled: true,
        weeklyReportsEnabled: true,
        applicationAlertsEnabled: true,
        systemUpdatesEnabled: false,
        autoPublishVacancies: false,
        defaultVacancyDuration: 30,
        maxApplicationsPerJob: 100,
        requireAssessment: true,
        allowRemoteWork: true,
        autoArchiveExpired: true,
        dataRetentionPeriod: 24,
        anonymizeData: true,
        shareAnalytics: false,
        allowDataExport: true,
        gdprCompliance: true,
        auditLogging: true
      };

      const response = await settingsApi.updateSystemSettings(defaultSettings);
      if (response.isSuccess) {
        setSettings(defaultSettings);
        toast({
          title: "Settings Reset",
          description: "All settings have been restored to defaults.",
        });
      }
    } catch (error) {
      toast({
        title: "Reset Failed",
        description: "Could not reset settings.",
        variant: "destructive"
      });
    } finally {
      setResetting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">System Settings</h1>
        <p className="text-muted-foreground mt-2">Configure platform-wide settings and preferences</p>
      </div>

      <Tabs defaultValue="branding" className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="branding">Branding</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="defaults">Defaults</TabsTrigger>
          <TabsTrigger value="integrations">Integrations</TabsTrigger>
          <TabsTrigger value="privacy">Privacy</TabsTrigger>
        </TabsList>

        <TabsContent value="branding" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Brand Colors */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Palette className="h-5 w-5" />
                  Brand Colors
                </CardTitle>
                <CardDescription>
                  Customize your platform's color scheme
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="primary-color">Primary Color</Label>
                  <div className="flex items-center gap-3">
                    <Input
                      id="primary-color"
                      type="color"
                      value={settings.primaryColor}
                      onChange={(e) => handleChange('primaryColor', e.target.value)}
                      className="w-16 h-10"
                    />
                    <Input
                      value={settings.primaryColor}
                      onChange={(e) => handleChange('primaryColor', e.target.value)}
                      className="flex-1"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="secondary-color">Secondary Color</Label>
                  <div className="flex items-center gap-3">
                    <Input
                      id="secondary-color"
                      type="color"
                      value={settings.secondaryColor}
                      onChange={(e) => handleChange('secondaryColor', e.target.value)}
                      className="w-16 h-10"
                    />
                    <Input
                      value={settings.secondaryColor}
                      onChange={(e) => handleChange('secondaryColor', e.target.value)}
                      className="flex-1"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Logo & Branding */}
            <Card>
              <CardHeader>
                <CardTitle>Logo & Branding</CardTitle>
                <CardDescription>
                  Upload and manage your company branding
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Company Logo</Label>
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-muted rounded-lg flex items-center justify-center">
                      <img
                        src="/lovable-upload/00fdb391-732a-47d0-b1aa-cf4f4ec6c384.png"
                        alt="System Logo"
                        className="h-16 w-16 rounded-lg object-contain bg-muted p-2 border"
                      />
                    </div>
                    <div className="flex-1 space-y-2">
                      <Button variant="outline" size="sm">
                        <Upload className="h-4 w-4 mr-2" />
                        Upload New Logo
                      </Button>
                      <p className="text-xs text-muted-foreground">
                        Recommended: 512x512px, PNG or SVG
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="company-name">Display Name</Label>
                  <Input
                    id="company-name"
                    value={settings.companyName}
                    onChange={(e) => handleChange('companyName', e.target.value)}
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="notifications" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                Notification Preferences
              </CardTitle>
              <CardDescription>
                Configure how and when to receive notifications
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-4">
                  <h4 className="font-medium flex items-center gap-2">
                    <Smartphone className="h-4 w-4" />
                    Delivery Methods
                  </h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <Label htmlFor="email-notifications">Email Notifications</Label>
                        <p className="text-sm text-muted-foreground">Receive notifications via email</p>
                      </div>
                      <Switch
                        id="email-notifications"
                        checked={settings.emailNotificationsEnabled}
                        onCheckedChange={(checked) => handleChange('emailNotificationsEnabled', checked)}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <Label htmlFor="sms-notifications">SMS Notifications</Label>
                        <p className="text-sm text-muted-foreground">Receive urgent notifications via SMS</p>
                      </div>
                      <Switch
                        id="sms-notifications"
                        checked={settings.smsNotificationsEnabled}
                        onCheckedChange={(checked) => handleChange('smsNotificationsEnabled', checked)}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <Label htmlFor="inapp-notifications">In-App Notifications</Label>
                        <p className="text-sm text-muted-foreground">Show notifications in the platform</p>
                      </div>
                      <Switch
                        id="inapp-notifications"
                        checked={settings.inAppNotificationsEnabled}
                        onCheckedChange={(checked) => handleChange('inAppNotificationsEnabled', checked)}
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="font-medium">Notification Types</h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <Label htmlFor="weekly-reports">Weekly Reports</Label>
                        <p className="text-sm text-muted-foreground">Receive weekly summary reports</p>
                      </div>
                      <Switch
                        id="weekly-reports"
                        checked={settings.weeklyReportsEnabled}
                        onCheckedChange={(checked) => handleChange('weeklyReportsEnabled', checked)}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <Label htmlFor="application-alerts">Application Alerts</Label>
                        <p className="text-sm text-muted-foreground">New application notifications</p>
                      </div>
                      <Switch
                        id="application-alerts"
                        checked={settings.applicationAlertsEnabled}
                        onCheckedChange={(checked) => handleChange('applicationAlertsEnabled', checked)}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <Label htmlFor="system-updates">System Updates</Label>
                        <p className="text-sm text-muted-foreground">Platform updates and maintenance</p>
                      </div>
                      <Switch
                        id="system-updates"
                        checked={settings.systemUpdatesEnabled}
                        onCheckedChange={(checked) => handleChange('systemUpdatesEnabled', checked)}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="defaults" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Default Vacancy Settings
              </CardTitle>
              <CardDescription>
                Configure default settings for new vacancies
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="auto-publish">Auto-publish Vacancies</Label>
                      <p className="text-sm text-muted-foreground">Automatically publish when created</p>
                    </div>
                    <Switch
                      id="auto-publish"
                      checked={settings.autoPublishVacancies}
                      onCheckedChange={(checked) => handleChange('autoPublishVacancies', checked)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="default-duration">Default Duration (days)</Label>
                    <Select
                      value={settings.defaultVacancyDuration.toString()}
                      onValueChange={(value) => handleChange('defaultVacancyDuration', parseInt(value))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="15">15 days</SelectItem>
                        <SelectItem value="30">30 days</SelectItem>
                        <SelectItem value="45">45 days</SelectItem>
                        <SelectItem value="60">60 days</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="max-applications">Max Applications</Label>
                    <Input
                      id="max-applications"
                      type="number"
                      value={settings.maxApplicationsPerJob}
                      onChange={(e) => handleChange('maxApplicationsPerJob', parseInt(e.target.value))}
                      placeholder="Enter maximum number"
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="require-assessment">Require Assessment</Label>
                      <p className="text-sm text-muted-foreground">Mandate assessments for all vacancies</p>
                    </div>
                    <Switch
                      id="require-assessment"
                      checked={settings.requireAssessment}
                      onCheckedChange={(checked) => handleChange('requireAssessment', checked)}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="allow-remote">Allow Remote Work</Label>
                      <p className="text-sm text-muted-foreground">Enable remote work option by default</p>
                    </div>
                    <Switch
                      id="allow-remote"
                      checked={settings.allowRemoteWork}
                      onCheckedChange={(checked) => handleChange('allowRemoteWork', checked)}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="auto-archive">Auto-archive Expired</Label>
                      <p className="text-sm text-muted-foreground">Automatically archive expired vacancies</p>
                    </div>
                    <Switch
                      id="auto-archive"
                      checked={settings.autoArchiveExpired}
                      onCheckedChange={(checked) => handleChange('autoArchiveExpired', checked)}
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="integrations" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Key className="h-5 w-5" />
                API Keys & Integrations
              </CardTitle>
              <CardDescription>
                Manage third-party integrations and API access
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {apiKeys.map((api) => (
                <div key={api.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <h4 className="font-medium">{api.name}</h4>
                    <p className="text-sm text-muted-foreground">
                      Key: {api.key} • Last used: {api.lastUsed}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-1 text-xs rounded-full ${api.status === 'Active'
                      ? 'bg-success/10 text-success'
                      : 'bg-muted text-muted-foreground'
                      }`}>
                      {api.status}
                    </span>
                    <Button variant="ghost" size="sm">
                      <Eye className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}

              <Button variant="outline" className="w-full">
                <Key className="h-4 w-4 mr-2" />
                Add New Integration
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="privacy" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Data Privacy & Compliance
              </CardTitle>
              <CardDescription>
                Configure privacy settings and compliance options
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="data-retention">Data Retention Period (months)</Label>
                    <Select
                      value={settings.dataRetentionPeriod.toString()}
                      onValueChange={(value) => handleChange('dataRetentionPeriod', parseInt(value))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="12">12 months</SelectItem>
                        <SelectItem value="24">24 months</SelectItem>
                        <SelectItem value="36">36 months</SelectItem>
                        <SelectItem value="60">5 years</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="anonymize-data">Anonymize Data</Label>
                      <p className="text-sm text-muted-foreground">Remove personal identifiers from stored data</p>
                    </div>
                    <Switch
                      id="anonymize-data"
                      checked={settings.anonymizeData}
                      onCheckedChange={(checked) => handleChange('anonymizeData', checked)}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="share-analytics">Share Analytics</Label>
                      <p className="text-sm text-muted-foreground">Allow anonymous usage analytics</p>
                    </div>
                    <Switch
                      id="share-analytics"
                      checked={settings.shareAnalytics}
                      onCheckedChange={(checked) => handleChange('shareAnalytics', checked)}
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="allow-export">Allow Data Export</Label>
                      <p className="text-sm text-muted-foreground">Users can request their data</p>
                    </div>
                    <Switch
                      id="allow-export"
                      checked={settings.allowDataExport}
                      onCheckedChange={(checked) => handleChange('allowDataExport', checked)}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="gdpr-compliance">GDPR Compliance</Label>
                      <p className="text-sm text-muted-foreground">Enable GDPR compliance features</p>
                    </div>
                    <Switch
                      id="gdpr-compliance"
                      checked={settings.gdprCompliance}
                      onCheckedChange={(checked) => handleChange('gdprCompliance', checked)}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="audit-logging">Audit Logging</Label>
                      <p className="text-sm text-muted-foreground">Log all system activities</p>
                    </div>
                    <Switch
                      id="audit-logging"
                      checked={settings.auditLogging}
                      onCheckedChange={(checked) => handleChange('auditLogging', checked)}
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Save Button */}
      <div className="flex justify-end gap-3">
        <Button variant="outline" onClick={handleReset} disabled={resetting}>
          {resetting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <RotateCcw className="h-4 w-4 mr-2" />}
          Reset to Defaults
        </Button>
        <Button onClick={handleSave} disabled={saving}>
          {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
          Save All Settings
        </Button>
      </div>
    </div>
  );
};

export default SystemSettings;