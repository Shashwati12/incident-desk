import { Route, Routes } from 'react-router-dom';
import { GuestOnly, RequireAdmin, RequireAuth } from './components/RouteGuards.jsx';
import { Layout } from './components/Layout.jsx';
import { DashboardPage } from './pages/DashboardPage.jsx';
import { IncidentDetailPage } from './pages/IncidentDetailPage.jsx';
import { IncidentsPage } from './pages/IncidentsPage.jsx';
import { LoginPage } from './pages/LoginPage.jsx';
import { NewIncidentPage } from './pages/NewIncidentPage.jsx';
import { NotFoundPage } from './pages/NotFoundPage.jsx';
import { RegisterPage } from './pages/RegisterPage.jsx';
import { ServicesPage } from './pages/ServicesPage.jsx';
import { UsersPage } from './pages/UsersPage.jsx';

export function App() {
  return (
    <Routes>
      <Route element={<GuestOnly />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      <Route element={<RequireAuth />}>
        <Route element={<Layout />}>
          <Route index element={<DashboardPage />} />
          <Route path="/incidents" element={<IncidentsPage />} />
          <Route path="/incidents/new" element={<NewIncidentPage />} />
          <Route path="/incidents/:id" element={<IncidentDetailPage />} />
          <Route element={<RequireAdmin />}>
            <Route path="/services" element={<ServicesPage />} />
            <Route path="/users" element={<UsersPage />} />
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Route>
    </Routes>
  );
}
