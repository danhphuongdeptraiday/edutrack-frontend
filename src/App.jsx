import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import { ProtectedRoute } from './routes/ProtectedRoute.jsx';

import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import MagicLinkRequestPage from './pages/MagicLinkRequestPage.jsx';
import MagicLinkVerifyPage from './pages/MagicLinkVerifyPage.jsx';
import JoinClassPage from './pages/JoinClassPage.jsx';
import TeacherDashboardPage from './pages/TeacherDashboardPage.jsx';
import ClassDetailPage from './pages/ClassDetailPage.jsx';
import StudentDashboardPage from './pages/StudentDashboardPage.jsx';
import StudentClassPage from './pages/StudentClassPage.jsx';
import LessonPlayerPage from './pages/LessonPlayerPage.jsx';

function Home() {
  const { user, loading } = useAuth();
  if (loading) return <p className="page-loading">Loading...</p>;
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={user.role === 'TEACHER' ? '/teacher' : '/student'} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/magic-link" element={<MagicLinkRequestPage />} />
      <Route path="/magic-login" element={<MagicLinkVerifyPage />} />
      <Route path="/join-class" element={<JoinClassPage />} />

      <Route
        path="/teacher"
        element={
          <ProtectedRoute role="TEACHER">
            <TeacherDashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/teacher/classes/:classId"
        element={
          <ProtectedRoute role="TEACHER">
            <ClassDetailPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/student"
        element={
          <ProtectedRoute role="STUDENT">
            <StudentDashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/classes/:classId"
        element={
          <ProtectedRoute role="STUDENT">
            <StudentClassPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/classes/:classId/levels/:levelId/lessons/:lessonId"
        element={
          <ProtectedRoute role="STUDENT">
            <LessonPlayerPage />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
