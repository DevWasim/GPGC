import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AuthLayout, DashboardLayout } from './layouts';
import { RoleSelect, LoginPage } from './pages/auth';
import ErrorBoundary from './components/common/ErrorBoundary';

// Initialize theme and sidebar from localStorage
function initializeAppearance() {
  const savedAppearance = localStorage.getItem('appearancePrefs');
  if (savedAppearance) {
    try {
      const prefs = JSON.parse(savedAppearance);
      if (prefs.theme) {
        document.documentElement.setAttribute('data-theme', prefs.theme);
      }
      if (prefs.sidebarStyle) {
        document.documentElement.setAttribute('data-sidebar', prefs.sidebarStyle);
      }
    } catch (e) {
      console.error('Failed to parse appearance preferences:', e);
    }
  }
}

// Run immediately on load
initializeAppearance();

// Admin Pages
import {
  AdminDashboard,
  TeacherManagement,
  StudentManagement,
  SemesterManagement,
  AccessControl,
  AdminSettings,
  AuditLogs
} from './pages/admin';

// Teacher Pages
import {
  TeacherDashboard,
  AttendanceManagement,
  TestManagement,
  HomeworkManagement,
  MarksEntry,
  TeacherChat
} from './pages/teacher';

// Student Pages
import {
  StudentDashboard,
  StudentTests,
  StudentHomework,
  StudentResults,
  StudentAttendance,
  StudentChat,
  StudentTestAttempt
} from './pages/student';

// Protected Route Component
function ProtectedRoute({ children, allowedRoles }) {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
}

// Admin Routes
function AdminRoutes() {
  return (
    <ProtectedRoute allowedRoles={['admin']}>
      <DashboardLayout role="admin">
        <Routes>
          <Route index element={<AdminDashboard />} />
          <Route path="teachers" element={<TeacherManagement />} />
          <Route path="students" element={<StudentManagement />} />
          <Route path="semesters" element={<SemesterManagement />} />
          <Route path="access" element={<AccessControl />} />
          <Route path="audit-logs" element={<AuditLogs />} />
          <Route path="settings" element={<AdminSettings />} />
        </Routes>
      </DashboardLayout>
    </ProtectedRoute>
  );
}

// Teacher Routes
function TeacherRoutes() {
  return (
    <ProtectedRoute allowedRoles={['teacher']}>
      <DashboardLayout role="teacher">
        <Routes>
          <Route index element={<TeacherDashboard />} />
          <Route path="attendance" element={<AttendanceManagement />} />
          <Route path="tests" element={<TestManagement />} />
          <Route path="homework" element={<HomeworkManagement />} />
          <Route path="marks" element={<MarksEntry />} />
          <Route path="chat" element={<TeacherChat />} />
        </Routes>
      </DashboardLayout>
    </ProtectedRoute>
  );
}

// Student Routes
function StudentRoutes() {
  return (
    <ProtectedRoute allowedRoles={['student']}>
      <DashboardLayout role="student">
        <Routes>
          <Route index element={<StudentDashboard />} />
          <Route path="tests" element={<StudentTests />} />
          <Route path="tests/:id/attempt" element={<StudentTestAttempt />} />
          <Route path="homework" element={<StudentHomework />} />
          <Route path="results" element={<StudentResults />} />
          <Route path="attendance" element={<StudentAttendance />} />
          <Route path="chat" element={<StudentChat />} />
        </Routes>
      </DashboardLayout>
    </ProtectedRoute>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<AuthLayout><RoleSelect /></AuthLayout>} />
            <Route path="/login" element={<AuthLayout><LoginPage /></AuthLayout>} />

            {/* Admin Routes */}
            <Route path="/admin/*" element={<AdminRoutes />} />

            {/* Teacher Routes */}
            <Route path="/teacher/*" element={<TeacherRoutes />} />

            {/* Student Routes */}
            <Route path="/student/*" element={<StudentRoutes />} />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;
