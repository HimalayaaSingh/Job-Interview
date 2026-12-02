import { Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/AppShell.jsx';
import { ProtectedRoute } from './components/ProtectedRoute.jsx';
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import NotFound from './pages/NotFound.jsx';
import DashboardPlaceholder from './pages/DashboardPlaceholder.jsx';

export default function App() {
  return <Routes><Route element={<AppShell />}>
    <Route index element={<Home />} />
    <Route path="login" element={<Login />} />
    <Route path="register" element={<Register />} />
    <Route element={<ProtectedRoute roles={['candidate']} />}><Route path="candidate" element={<DashboardPlaceholder />} /></Route>
    <Route element={<ProtectedRoute roles={['employer']} />}><Route path="employer" element={<DashboardPlaceholder />} /></Route>
    <Route element={<ProtectedRoute roles={['admin']} />}><Route path="admin" element={<DashboardPlaceholder />} /></Route>
    <Route path="*" element={<NotFound />} />
  </Route></Routes>;
}
