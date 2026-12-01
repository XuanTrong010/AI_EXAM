import { Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from '../components/layout/AppLayout';
import { AboutPage } from '../pages/About/AboutPage';
import { AnalyticsPage } from '../pages/Analytics/AnalyticsPage';
import { DashboardPage } from '../pages/Dashboard/DashboardPage';
import { EventsPage } from '../pages/Events/EventsPage';
import { MonitoringPage } from '../pages/Monitoring/MonitoringPage';
import { ReportsPage } from '../pages/Reports/ReportsPage';
import { SessionsPage } from '../pages/Sessions/SessionsPage';
import { SettingsPage } from '../pages/Settings/SettingsPage';

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/monitoring" element={<MonitoringPage />} />
        <Route path="/sessions" element={<SessionsPage />} />
        <Route path="/events" element={<EventsPage />} />
        <Route path="/analytics" element={<AnalyticsPage />} />
        <Route path="/reports" element={<ReportsPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
