import { Route, Routes } from 'react-router-dom';
import { AppShell } from './components/AppShell.jsx';
import { ProtectedRoute } from './components/ProtectedRoute.jsx';
import Home from './pages/Home.jsx';
import Jobs from './pages/Jobs.jsx';
import JobDetails from './pages/JobDetails.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import NotFound from './pages/NotFound.jsx';
import DashboardPlaceholder from './pages/DashboardPlaceholder.jsx';
import EmployerDashboard from './pages/EmployerDashboard.jsx';
import CompanyForm from './pages/CompanyForm.jsx';
import EmployerJobForm from './pages/EmployerJobForm.jsx';
import EmployerApplicants from './pages/EmployerApplicants.jsx';
import Notifications from './pages/Notifications.jsx';
import CandidateApplications from './pages/CandidateApplications.jsx';

export default function App() {
  return <Routes><Route element={<AppShell />}>
    <Route index element={<Home />} />
    <Route path="jobs" element={<Jobs />} />
    <Route path="jobs/:id" element={<JobDetails />} />
    <Route path="login" element={<Login />} />
    <Route path="register" element={<Register />} />
    <Route element={<ProtectedRoute />}><Route path="notifications" element={<Notifications />} /></Route>
    <Route element={<ProtectedRoute roles={['candidate']} />}><Route path="candidate" element={<DashboardPlaceholder />} /><Route path="candidate/applications" element={<CandidateApplications />} /></Route>
    <Route element={<ProtectedRoute roles={['employer']} />}>
      <Route path="employer" element={<EmployerDashboard />} />
      <Route path="employer/company" element={<CompanyForm />} />
      <Route path="employer/jobs/new" element={<EmployerJobForm />} />
      <Route path="employer/jobs/:id/edit" element={<EmployerJobForm />} />
      <Route path="employer/jobs/:id/applicants" element={<EmployerApplicants />} />
    </Route>
    <Route element={<ProtectedRoute roles={['admin']} />}><Route path="admin" element={<DashboardPlaceholder />} /></Route>
    <Route path="*" element={<NotFound />} />
  </Route></Routes>;
}
