import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import Login from "@/pages/auth/Login";
import ForgotPassword from "@/pages/auth/ForgotPassword";
import Register from "@/pages/auth/Register";
import RegisterCompanyAdmin from "@/pages/auth/RegisterCompanyAdmin";
import CompanyRegistration from "@/pages/auth/CompanyRegistration";
import SelectPlan from "@/pages/auth/SelectPlan";
import Payment from "@/pages/auth/Payment";
import Unauthorized from "@/pages/Unauthorized";

import Index from "./pages/Index";
import ApplicantHome from "./pages/ApplicantHome";
import JobDetails from "./pages/JobDetails";
import NotificationCenter from "./pages/NotificationCenter";
import Assessment from "./pages/Assessment";
import Interview from "./pages/Interview";
import Settings from "./pages/Settings";
import NotFound from "./pages/NotFound";
import HelpCenter from "./pages/HelpCenter";
import Legal from "./pages/Legal";
import AdminLayout from "./components/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminModuleSelection from "./pages/admin/AdminModuleSelection";
import AllVacancies from "./pages/admin/AllVacancies";
import VacancyCreation from "./pages/admin/VacancyCreation";
import VacancyDetails from "./pages/admin/VacancyDetails";
import AssessmentsList from "./pages/admin/AssessmentsList";
import AssessmentGenerator from "./pages/admin/AssessmentGenerator";
import AssessmentView from "./pages/admin/AssessmentView";
import AssessmentEdit from "./pages/admin/AssessmentEdit";
import AssessmentAssign from "./pages/admin/AssessmentAssign";
import InterviewCreation from "./pages/admin/InterviewCreation";
import InterviewsList from "./pages/admin/InterviewsList";
import InterviewDetails from "./pages/admin/InterviewDetails";
import EditInterview from "./pages/admin/EditInterview";
import CompanyProfile from "./pages/admin/CompanyProfile";
import CompanyList from "./pages/admin/CompanyList";
import CompanyManagement from "./pages/admin/CompanyManagement";
import CompanyCreate from "./pages/admin/CompanyCreate";
import HRAccountManagement from "./pages/admin/HRAccountManagement";
import PackageSubscription from "./pages/admin/PackageSubscription";
import VacancyInsights from "./pages/admin/VacancyInsights";
import SystemSettings from "./pages/admin/SystemSettings";
import ActivityLog from "./pages/admin/ActivityLog";
import JobSearch from "./pages/JobSearch";
import ApplicantDashboard from "./pages/ApplicantDashboard";
import ApplicationsTracker from "./pages/ApplicationsTracker";
import Profile from "./pages/Profile";
import { CandidateVideoInterview } from "./pages/CandidateVideoInterview";
import { InterviewAnalyticsDashboard } from "./pages/InterviewAnalyticsDashboard";
import { CandidateInterviews } from './pages/CandidateInterviews';
import CandidateCVAnalysis from './pages/CandidateCVAnalysis';
import Candidates from './pages/admin/Candidates';
import CandidateDetails from './pages/admin/CandidateDetails';
import CompanyDetails from "./pages/CompanyDetails";
import CandidatePublicDetails from "./pages/CandidateDetails";

import Companies from "./pages/Companies";
import PublicCandidates from "./pages/Candidates";
import ApplicantCompanyProfile from "./pages/CompanyProfile";
import BookmarkedVacancies from "./pages/BookmarkedVacancies";

const queryClient = new QueryClient();

const RegisterCompanyRedirect = () => {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <Navigate to="/create-company-profile" replace /> : <Navigate to="/register-company-admin" replace />;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <AuthProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Index />} />
            <Route path="/login" element={<Login />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/register" element={<Register />} />
            <Route path="/register-company-admin" element={<RegisterCompanyAdmin />} />
            <Route path="/register-company" element={<RegisterCompanyRedirect />} />
            <Route path="/unauthorized" element={<Unauthorized />} />
            {/* <Route path="/jobs" element={<JobSearch />} /> Moved to Protected Candidate */}
            {/* <Route path="/job/:id" element={<JobDetails />} /> Moved to Protected Candidate */}
            <Route path="/careers/:id" element={<JobDetails />} /> {/* Public vacancy link */}
            {/* <Route path="/companies" element={<Companies />} /> Moved to Protected Candidate */}
            {/* <Route path="/candidates" element={<PublicCandidates />} /> Moved to Protected Candidate */}
            {/* <Route path="/company/:id" element={<ApplicantCompanyProfile />} /> Moved to Protected Candidate */}
            {/* <Route path="/candidate/:id" element={<CandidateDetails />} /> Moved to Protected Candidate */}
            <Route path="/help" element={<HelpCenter />} />
            <Route path="/legal" element={<Legal />} />

            {/* Protected Applicant Routes - Only Candidates can access */}
            <Route element={<ProtectedRoute allowedRoles={['Candidate']} />}>
              <Route path="/welcome" element={<ApplicantHome />} />
              <Route path="/dashboard" element={<ApplicantDashboard />} />
              <Route path="/applications" element={<ApplicationsTracker />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/notifications" element={<NotificationCenter />} />
              <Route path="/assessment/:id" element={<Assessment />} />
              <Route path="/interview/:id" element={<Interview />} />
              <Route path="/interview/:id/video" element={<CandidateVideoInterview />} />
              <Route path="/interviews" element={<CandidateInterviews />} />
              <Route path="/cv-analysis" element={<CandidateCVAnalysis />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/bookmarks" element={<BookmarkedVacancies />} />
              <Route path="/jobs" element={<JobSearch />} />
              <Route path="/job/:id" element={<JobDetails />} />
              <Route path="/companies" element={<Companies />} />
              <Route path="/company/:id" element={<ApplicantCompanyProfile />} />
              <Route path="/candidates" element={<PublicCandidates />} />
              <Route path="/candidate/:id" element={<CandidateDetails />} />
            </Route>

            {/* Admin Portal Routes - Protected for Admin and HR */}
            <Route path="/admin" element={<ProtectedRoute allowedRoles={['Admin', 'HR']} />}>
              {/* Module Selection Landing Page */}
              <Route index element={<AdminModuleSelection />} />

              {/* Recruitment Module & Shared System Pages */}
              <Route element={<AdminLayout />}>
                <Route path="dashboard" element={<AdminDashboard />} />
                <Route path="vacancies" element={<AllVacancies />} />
                <Route path="vacancies/create" element={<VacancyCreation />} />
                <Route path="vacancies/:id" element={<VacancyDetails />} />
                <Route path="vacancies/:id/edit" element={<VacancyCreation />} />
                <Route path="candidates" element={<Candidates />} />
                <Route path="candidates/:id" element={<CandidateDetails />} />
                <Route path="assessments" element={<AssessmentsList />} />
                <Route path="assessments/create" element={<AssessmentGenerator />} />
                <Route path="assessments/:id/view" element={<AssessmentView />} />
                <Route path="assessments/:id/edit" element={<AssessmentEdit />} />
                <Route path="assessments/:id/assign" element={<AssessmentAssign />} />
                <Route path="interviews" element={<InterviewsList />} />
                <Route path="interviews/create" element={<InterviewCreation />} />
                <Route path="interviews/:id/view" element={<InterviewDetails />} />
                <Route path="interviews/:id/edit" element={<EditInterview />} />
                <Route path="interviews/:id/analytics" element={<InterviewAnalyticsDashboard />} />

                {/* Companies Management */}
                {/* Admin sees company list, HR/Company sees their profile */}
                <Route path="company-profile" element={<CompanyManagement />} />
                {/* Route for creating new company (admin only) */}
                <Route path="company-profile/create" element={<CompanyCreate />} />
                {/* Direct route for editing specific company (admin only via CompanyList) */}
                <Route path="company-profile/:id" element={<CompanyProfile />} />

                <Route path="hr-management" element={<HRAccountManagement />} />
                <Route path="subscription" element={<PackageSubscription />} />
                <Route path="insights" element={<VacancyInsights />} />
                <Route path="system-settings" element={<SystemSettings />} />
                <Route path="activity-log" element={<ActivityLog />} />
              </Route>
            </Route>

            {/* Protected Routes for Company Setup (Authenticated but maybe no role yet or HR) */}
            <Route element={<ProtectedRoute />}>
              <Route path="/create-company-profile" element={<CompanyRegistration />} />
              <Route path="/select-plan" element={<SelectPlan />} />
              <Route path="/payment" element={<Payment />} />
            </Route>

            {/* Catch-all */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
