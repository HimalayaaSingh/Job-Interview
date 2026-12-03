import { useEffect } from 'react';
import { Route, Routes } from 'react-router-dom';
import { AppShell } from './components/AppShell.jsx';
import { ProtectedRoute } from './components/ProtectedRoute.jsx';
import Home from './pages/Home.jsx';
import Jobs from './pages/Jobs.jsx';
import JobDetails from './pages/JobDetails.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import NotFound from './pages/NotFound.jsx';
import CandidateDashboard from './pages/CandidateDashboard.jsx';
import CandidateProfile from './pages/CandidateProfile.jsx';
import CandidateApplications from './pages/CandidateApplications.jsx';
import EmployerDashboard from './pages/EmployerDashboard.jsx';
import CompanyForm from './pages/CompanyForm.jsx';
import EmployerJobForm from './pages/EmployerJobForm.jsx';
import EmployerApplicants from './pages/EmployerApplicants.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import AdminUsers from './pages/AdminUsers.jsx';
import AdminJobs from './pages/AdminJobs.jsx';
import Notifications from './pages/Notifications.jsx';
import { useToast } from './components/ui/Toast.jsx';
import { setSessionToast } from './services/api.js';

export default function App() {
  const toast = useToast();
  useEffect(() => { setSessionToast(toast); return () => setSessionToast(() => {}); }, [toast]);
  return <Routes><Route element={<AppShell />}>
    <Route index element={<Home />} />
    <Route path="jobs" element={<Jobs />} />
    <Route path="jobs/:id" element={<JobDetails />} />
    <Route path="login" element={<Login />} />
    <Route path="register" element={<Register />} />
    <Route element={<ProtectedRoute />}><Route path="notifications" element={<Notifications />} /></Route>
    <Route element={<ProtectedRoute roles={['candidate']} />}>
      <Route path="candidate" element={<CandidateDashboard />} />
      <Route path="candidate/profile" element={<CandidateProfile />} />
      <Route path="candidate/applications" element={<CandidateApplications />} />
    </Route>
    <Route element={<ProtectedRoute roles={['employer']} />}>
      <Route path="employer" element={<EmployerDashboard />} />
      <Route path="employer/company" element={<CompanyForm />} />
      <Route path="employer/jobs/new" element={<EmployerJobForm />} />
      <Route path="employer/jobs/:id/edit" element={<EmployerJobForm />} />
      <Route path="employer/jobs/:id/applicants" element={<EmployerApplicants />} />
    </Route>
    <Route element={<ProtectedRoute roles={['admin']} />}>
      <Route path="admin" element={<AdminDashboard />} />
      <Route path="admin/users" element={<AdminUsers />} />
      <Route path="admin/jobs" element={<AdminJobs />} />
    </Route>
    <Route path="*" element={<NotFound />} />
  </Route></Routes>;
}
