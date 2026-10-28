import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { Layout } from './components/layout/Layout';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { StudentsPage } from './pages/StudentsPage';
import { TeachersPage } from './pages/TeachersPage';
import { AttendancePage } from './pages/AttendancePage';
import { FeesPage } from './pages/FeesPage';
import { TimetablePage } from './pages/TimetablePage';
import { ExamsPage } from './pages/ExamsPage';
import { HomeworkPage } from './pages/HomeworkPage';
import { NoticesPage } from './pages/NoticesPage';
import { ChatPage } from './pages/ChatPage';
import { AIAssistantPage } from './pages/AIAssistantPage';
import { ReportsPage } from './pages/ReportsPage';
import { TeacherHomePage } from './pages/TeacherHomePage';
import { PortalHomePage } from './pages/PortalHomePage';
import type { RoleType } from '../../../packages/shared-types';

const ProtectedLayout: React.FC = () => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-[#FAF7F2] dark:bg-stone-950">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-3 border-brand-500 border-t-transparent rounded-full animate-spin" />
          <div className="text-xs font-semibold text-stone-500 dark:text-stone-400">Loading EduFlow...</div>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <Layout />;
};

const HomePage: React.FC = () => {
  const { user } = useAuth();

  if (user?.role === 'ADMIN') return <DashboardPage />;
  if (user?.role === 'TEACHER') return <TeacherHomePage />;
  return <PortalHomePage />;
};

const RoleRoute: React.FC<{ roles: RoleType[]; children: React.ReactNode }> = ({ roles, children }) => {
  const { user } = useAuth();

  if (!user || !roles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

const AuthCheck: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isLoading } = useAuth();
  if (isLoading) return null;
  if (user) return <Navigate to="/" replace />;
  return <>{children}</>;
};

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route
              path="/login"
              element={
                <AuthCheck>
                  <LoginPage />
                </AuthCheck>
              }
            />
            <Route path="/" element={<ProtectedLayout />}>
              <Route index element={<HomePage />} />
              <Route path="students" element={<RoleRoute roles={['ADMIN', 'TEACHER']}><StudentsPage /></RoleRoute>} />
              <Route path="teachers" element={<RoleRoute roles={['ADMIN']}><TeachersPage /></RoleRoute>} />
              <Route path="attendance" element={<RoleRoute roles={['ADMIN', 'TEACHER']}><AttendancePage /></RoleRoute>} />
              <Route path="fees" element={<RoleRoute roles={['ADMIN']}><FeesPage /></RoleRoute>} />
              <Route path="timetable" element={<TimetablePage />} />
              <Route path="exams" element={<ExamsPage />} />
              <Route path="homework" element={<HomeworkPage />} />
              <Route path="notices" element={<NoticesPage />} />
              <Route path="chat" element={<RoleRoute roles={['ADMIN']}><ChatPage /></RoleRoute>} />
              <Route path="ai-assistant" element={<RoleRoute roles={['ADMIN']}><AIAssistantPage /></RoleRoute>} />
              <Route path="reports" element={<RoleRoute roles={['ADMIN']}><ReportsPage /></RoleRoute>} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;
