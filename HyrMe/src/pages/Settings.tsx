import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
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
import { User, Bell, Shield, Globe, Briefcase, Trash2, Download, HelpCircle, AlertTriangle, Lock, Smartphone, Loader2, CheckCircle, ChevronLeft } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { authApi } from '@/services/api/authApi';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/context/AuthContext';
import { isValidEmail, isValidPhone, cn } from '@/lib/utils';

const Settings: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user: authUser, refreshUser, logout, hasRole } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showDeactivateDialog, setShowDeactivateDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [activeTab, setActiveTab] = useState('account');
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [passwordUpdating, setPasswordUpdating] = useState(false);
  const [validationErrors, setValidationErrors] = useState<{ email?: string; phoneNumber?: string }>({});

  // Form State
  const [profileData, setProfileData] = useState({
    id: '',
    name: '',
    email: '',
    phoneNumber: '',
  });

  const [notifications, setNotifications] = useState({
    assessmentsNotificationsEnabled: true,
    interviewsNotificationsEnabled: true,
    jobSuggestionsNotificationsEnabled: false,
    applicationUpdatesNotificationsEnabled: true,
    emailNotificationsEnabled: true,
    smsNotificationsEnabled: false,
    inAppNotificationsEnabled: true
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

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const response = await authApi.getUserInfo();
        const success = response.isSuccess ?? (response as any).IsSuccess;
        const ui = response.userInfo ?? (response as any).UserInfo;

        if (success && ui) {
          setProfileData({
            id: ui.id || ui.Id || '',
            name: ui.name || ui.Name || '',
            email: ui.email || ui.Email || '',
            phoneNumber: ui.phoneNumber || ui.PhoneNumber || '',
          });
          setNotifications({
            assessmentsNotificationsEnabled: ui.assessmentsNotificationsEnabled ?? ui.AssessmentsNotificationsEnabled ?? true,
            interviewsNotificationsEnabled: ui.interviewsNotificationsEnabled ?? ui.InterviewsNotificationsEnabled ?? true,
            jobSuggestionsNotificationsEnabled: ui.jobSuggestionsNotificationsEnabled ?? ui.JobSuggestionsNotificationsEnabled ?? false,
            applicationUpdatesNotificationsEnabled: ui.applicationUpdatesNotificationsEnabled ?? ui.ApplicationUpdatesNotificationsEnabled ?? true,
            emailNotificationsEnabled: ui.emailNotificationsEnabled ?? ui.EmailNotificationsEnabled ?? true,
            smsNotificationsEnabled: ui.smsNotificationsEnabled ?? ui.SmsNotificationsEnabled ?? false,
            inAppNotificationsEnabled: ui.inAppNotificationsEnabled ?? ui.InAppNotificationsEnabled ?? true,
          });
          setPrivacy({
            profileVisible: ui.profileVisible ?? ui.ProfileVisible ?? true,
            shareWithThirdParty: ui.shareWithThirdParty ?? ui.ShareWithThirdParty ?? false,
            allowRecruiterContact: ui.allowRecruiterContact ?? ui.AllowRecruiterContact ?? true,
          });
          setPreferences({
            language: ui.language || ui.Language || 'en',
            timezone: ui.timezone || ui.Timezone || 'UTC',
            jobTypes: (ui.preferredJobTypes || ui.PreferredJobTypes || '').split(',').filter(Boolean),
            preferredDepartments: (ui.preferredDepartments || ui.PreferredDepartments || '').split(',').filter(Boolean),
            salaryRange: {
              min: ui.minSalary || ui.MinSalary || 0,
              max: ui.maxSalary || ui.MaxSalary || 100000
            }
          });
        } else {
          toast({
            title: "Data Error",
            description: "Could not load user profile. Please check your connection.",
            variant: "destructive",
          });
        }
      } catch (error) {
        console.error("Error fetching user data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, []);

  const handleSave = async () => {
    if (!profileData.name.trim()) {
      toast({
        title: "Validation Error",
        description: "Full Name is required.",
        variant: "destructive",
      });
      setSaving(false);
      return;
    }

    const errors: { email?: string; phoneNumber?: string } = {};
    if (!isValidEmail(profileData.email)) {
      errors.email = "Please enter a valid email address.";
    }
    if (profileData.phoneNumber && !isValidPhone(profileData.phoneNumber)) {
      errors.phoneNumber = "Please enter a valid phone number.";
    }

    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      toast({
        title: "Validation Error",
        description: "Please fix the invalid fields before saving.",
        variant: "destructive",
      });
      setSaving(false);
      return;
    }
    setValidationErrors({});

    try {
      const updateData = {
        id: profileData.id,
        name: profileData.name,
        email: profileData.email,
        phoneNumber: profileData.phoneNumber,
        ...notifications,
        ...privacy,
        language: preferences.language,
        timezone: preferences.timezone,
        preferredJobTypes: preferences.jobTypes.join(','),
        preferredDepartments: preferences.preferredDepartments.join(','),
        minSalary: preferences.salaryRange.min,
        maxSalary: preferences.salaryRange.max,
      };
      const response = await authApi.updateProfile(updateData);
      if (response.isSuccess) {
        toast({
          title: "Settings updated",
          description: "Your changes have been saved successfully.",
        });
        if (refreshUser) refreshUser();
      } else {
        const errorMsg = response.errorCode === 'DuplicateEmail'
          ? "This email address is already in use."
          : response.errorCode === 'DuplicatePhoneNumber'
            ? "This phone number is already registered to another account."
            : response.errors?.[0] || "Could not save changes.";

        toast({
          title: "Update failed",
          description: errorMsg,
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "An unexpected error occurred.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async () => {
    if (!passwordData.currentPassword || !passwordData.newPassword) {
      toast({
        title: "Error",
        description: "Please fill in all password fields.",
        variant: "destructive",
      });
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast({
        title: "Error",
        description: "New passwords do not match.",
        variant: "destructive",
      });
      return;
    }

    try {
      setPasswordUpdating(true);
      const response = await authApi.changePassword({
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword
      });

      if (response.isSuccess) {
        toast({
          title: "Success",
          description: "Your password has been changed successfully. Please log in again.",
        });
        setPasswordModalOpen(false);
        setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });

        // Logout and redirect
        setTimeout(() => {
          logout();
          navigate('/login');
        }, 1500);
      } else {
        toast({
          title: "Update failed",
          description: response.errors?.[0] || "Could not change password.",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "An unexpected error occurred.",
        variant: "destructive",
      });
    } finally {
      setPasswordUpdating(false);
    }
  };

  const handleLogoutAll = async () => {
    if (!profileData.id) return;
    try {
      const response = await authApi.logoutAllDevices(profileData.id);
      if (response.isSuccess) {
        toast({
          title: "Sessions cleared",
          description: "You have been logged out from all other devices.",
        });
      }
    } catch (error) {
      console.error("Logout all error:", error);
    }
  };

  const handleExportData = async (format: 'Json' | 'Pdf' | 'Docs' = 'Json') => {
    try {
      const data = await authApi.exportUserData(format);

      let blob: Blob;
      let filename: string;

      if (format === 'Json') {
        if (data.isSuccess && data.jsonData) {
          const jsonData = JSON.parse(data.jsonData);
          blob = new Blob([JSON.stringify(jsonData, null, 2)], { type: 'application/json' });
          filename = `user_data_${profileData.email}.json`;
        } else {
          throw new Error(data.errors?.[0] || "Could not export data.");
        }
      } else {
        // Blob from server
        blob = data;
        filename = `user_data_${profileData.email}.${format === 'Pdf' ? 'pdf' : 'docx'}`;
      }

      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      toast({
        title: "Success",
        description: `Your data has been exported as ${format} successfully.`,
      });
    } catch (error: any) {
      console.error("Error exporting data:", error);
      toast({
        title: "Export Failed",
        description: error.message || "An unexpected error occurred during export.",
        variant: "destructive",
      });
    }
  };

  const handleDeactivate = async () => {
    try {
      const response = await authApi.deactivateAccount();
      if (response.isSuccess) {
        toast({
          title: "Account Deactivated",
          description: "Your account has been deactivated. You will be logged out.",
        });
        setTimeout(() => logout(), 2000);
      } else {
        toast({
          title: "Deactivation Failed",
          description: response.errors?.[0] || "Could not deactivate account.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error deactivating account:", error);
      toast({
        title: "Error",
        description: "An unexpected error occurred.",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async () => {
    try {
      const response = await authApi.deleteAccount(profileData.id);
      if (response.isSuccess) {
        toast({
          title: "Account Deleted",
          description: "Your account has been deleted. You will be logged out.",
        });
        setTimeout(() => logout(), 2000);
      } else {
        toast({
          title: "Delete Failed",
          description: response.errors?.[0] || "Could not delete account.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error deleting account:", error);
      toast({
        title: "Error",
        description: "An unexpected error occurred.",
        variant: "destructive",
      });
    }
  };


  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <title>Account Settings | Manage Your Preferences and Privacy</title>
      <meta
        name="description"
        content="Manage your account settings, notification preferences, privacy controls, and application preferences."
      />

      <header className="bg-gradient-hero border-b border-border/50">
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="flex flex-col gap-6">
            <Button
              variant="ghost"
              className="w-fit text-white hover:bg-white/10 h-10 px-4 -ml-4 font-medium transition-all"
              onClick={() => {
                // If there is history, go back, otherwise go to dashboard
                if (window.history.length > 1) {
                  navigate(-1);
                } else {
                  navigate(hasRole('Admin') || hasRole('HR') ? '/admin' : '/dashboard');
                }
              }}
            >
              <ChevronLeft className="w-5 h-5 mr-2" />
              Back to Dashboard
            </Button>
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
        </div>
      </header>

      <section className="max-w-7xl mx-auto px-6 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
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
                    <Input
                      id="email"
                      type="email"
                      className={cn(validationErrors.email && "border-destructive focus-visible:ring-destructive")}
                      value={profileData.email}
                      onChange={(e) => {
                        setProfileData({ ...profileData, email: e.target.value });
                        if (validationErrors.email) setValidationErrors(prev => ({ ...prev, email: undefined }));
                      }}
                    />
                    {validationErrors.email && <p className="text-xs text-destructive mt-1">{validationErrors.email}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input
                      id="phone"
                      type="tel"
                      className={cn(validationErrors.phoneNumber && "border-destructive focus-visible:ring-destructive")}
                      value={profileData.phoneNumber}
                      onChange={(e) => {
                        setProfileData({ ...profileData, phoneNumber: e.target.value });
                        if (validationErrors.phoneNumber) setValidationErrors(prev => ({ ...prev, phoneNumber: undefined }));
                      }}
                    />
                    {validationErrors.phoneNumber && <p className="text-xs text-destructive mt-1">{validationErrors.phoneNumber}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name</Label>
                    <Input
                      id="name"
                      value={profileData.name}
                      onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                    />
                  </div>
                </div>

                <Separator />

                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Security</h3>
                  <div className="space-y-4">
                    <Dialog open={passwordModalOpen} onOpenChange={setPasswordModalOpen}>
                      <DialogTrigger asChild>
                        <Button variant="outline" className="w-full sm:w-auto">
                          <Lock className="w-4 h-4 mr-2" />
                          Change Password
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="sm:max-w-[425px]">
                        <DialogHeader>
                          <DialogTitle>Change Password</DialogTitle>
                          <DialogDescription>
                            Enter your current password and a new one to update your account security.
                          </DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                          <div className="space-y-2">
                            <Label htmlFor="current">Current Password</Label>
                            <Input
                              id="current"
                              type="password"
                              value={passwordData.currentPassword}
                              onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="new">New Password</Label>
                            <Input
                              id="new"
                              type="password"
                              value={passwordData.newPassword}
                              onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="confirm">Confirm New Password</Label>
                            <Input
                              id="confirm"
                              type="password"
                              value={passwordData.confirmPassword}
                              onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                            />
                          </div>
                        </div>
                        <DialogFooter>
                          <Button variant="outline" onClick={() => setPasswordModalOpen(false)}>Cancel</Button>
                          <Button onClick={handlePasswordChange} disabled={passwordUpdating}>
                            {passwordUpdating ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                            Update Password
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>

                    {/* 2FA and Active Sessions hidden as per user request */}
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
                      { key: 'assessmentsNotificationsEnabled', label: 'Assessment Invitations', description: 'Get notified when you receive new assessment invitations' },
                      { key: 'interviewsNotificationsEnabled', label: 'Interview Updates', description: 'Notifications about interview scheduling and changes' },
                      { key: 'jobSuggestionsNotificationsEnabled', label: 'Job Suggestions', description: 'Receive personalized job recommendations' },
                      { key: 'applicationUpdatesNotificationsEnabled', label: 'Application Status Changes', description: 'Updates on your job application status' }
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
                      { key: 'emailNotificationsEnabled', label: 'Email Notifications', description: 'Receive notifications via email' },
                      { key: 'smsNotificationsEnabled', label: 'SMS Notifications', description: 'Get text message alerts for urgent updates' },
                      { key: 'inAppNotificationsEnabled', label: 'In-App Notifications', description: 'Show notifications within the application' }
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
                    <Select value={preferences.language} onValueChange={(val) => setPreferences({ ...preferences, language: val })}>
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
                    <Select value={preferences.timezone} onValueChange={(val) => setPreferences({ ...preferences, timezone: val })}>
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
                            className="rounded border-gray-300"
                            checked={preferences.jobTypes.includes(type.toLowerCase())}
                            onChange={(e) => {
                              const types = e.target.checked
                                ? [...preferences.jobTypes, type.toLowerCase()]
                                : preferences.jobTypes.filter(t => t !== type.toLowerCase());
                              setPreferences({ ...preferences, jobTypes: types });
                            }}
                          />
                          <Label className="text-sm">{type}</Label>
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
                            className="rounded border-gray-300"
                            checked={preferences.preferredDepartments.includes(dept.toLowerCase())}
                            onChange={(e) => {
                              const depts = e.target.checked
                                ? [...preferences.preferredDepartments, dept.toLowerCase()]
                                : preferences.preferredDepartments.filter(d => d !== dept.toLowerCase());
                              setPreferences({ ...preferences, preferredDepartments: depts });
                            }}
                          />
                          <Label className="text-sm">{dept}</Label>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Salary Expectations (USD)</Label>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <Label htmlFor="minSalary" className="text-sm text-muted-foreground">Minimum</Label>
                        <Input
                          id="minSalary"
                          type="number"
                          value={preferences.salaryRange.min}
                          onChange={(e) => setPreferences({ ...preferences, salaryRange: { ...preferences.salaryRange, min: parseInt(e.target.value) } })}
                        />
                      </div>
                      <div className="space-y-1">
                        <Label htmlFor="maxSalary" className="text-sm text-muted-foreground">Maximum</Label>
                        <Input
                          id="maxSalary"
                          type="number"
                          value={preferences.salaryRange.max}
                          onChange={(e) => setPreferences({ ...preferences, salaryRange: { ...preferences.salaryRange, max: parseInt(e.target.value) } })}
                        />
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
                  <Button variant="outline" className="w-full justify-start" onClick={() => navigate('/help')}>
                    <HelpCircle className="w-4 h-4 mr-2" />
                    Help Center
                  </Button>
                  <Button variant="outline" className="w-full justify-start" onClick={() => navigate('/help?tab=contact')}>
                    Contact Support
                  </Button>
                  <Button variant="outline" className="w-full justify-start" onClick={() => navigate('/help?tab=faq')}>
                    Frequently Asked Questions
                  </Button>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" className="w-full justify-start">
                        <Download className="w-4 h-4 mr-2" />
                        Download My Data
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-56">
                      <DropdownMenuLabel>Choose Format</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={(e) => { e.preventDefault(); handleExportData('Pdf'); }}>
                        PDF Document (.pdf)
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={(e) => { e.preventDefault(); handleExportData('Docs'); }}>
                        Word Document (.docx)
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={(e) => { e.preventDefault(); handleExportData('Json'); }}>
                        Raw Data (.json)
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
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

                  <Button variant="outline" className="w-full justify-start" onClick={() => setShowDeactivateDialog(true)}>
                    Deactivate Account
                  </Button>

                  <Button variant="destructive" className="w-full justify-start" onClick={() => setShowDeleteDialog(true)}>
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete My Account
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>

        {/* Dialogs */}
        <AlertDialog open={showDeactivateDialog} onOpenChange={setShowDeactivateDialog}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This will deactivate your account. You will not be able to log in until an administrator reactivates it.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleDeactivate} className="bg-warning hover:bg-warning/90">
                Deactivate
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently soft-delete your account and remove access to all your data.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90 text-destructive-foreground">
                Delete Account
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Save Changes */}
        <div className="flex justify-end pt-6 border-t border-border/50">
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => navigate(-1)}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              Save Changes
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Settings;