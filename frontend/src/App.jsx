import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import AdminDashboard from './pages/admin/Dashboard';
import ExamManager from './pages/admin/ExamManager';
import QuestionManager from './pages/admin/QuestionManager';
import Analytics from './pages/admin/Analytics';
import StudentDashboard from './pages/student/Dashboard';
import ExamRoom from './pages/student/ExamRoom';
import Result from './pages/student/Result';

function AppRoutes() {
  const { user } = useAuth();

  return (
    <>
      {user && <Navbar />}
      <Routes>
        {/* Public routes */}
        <Route path="/login" element={!user ? <Login /> : <Navigate to="/" />} />
        <Route path="/register" element={!user ? <Register /> : <Navigate to="/" />} />

        {/* Admin routes */}
        <Route path="/admin" element={<ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/exams" element={<ProtectedRoute role="admin"><ExamManager /></ProtectedRoute>} />
        <Route path="/admin/exams/:examId/questions" element={<ProtectedRoute role="admin"><QuestionManager /></ProtectedRoute>} />
        <Route path="/admin/analytics/:examId" element={<ProtectedRoute role="admin"><Analytics /></ProtectedRoute>} />

        {/* Student routes */}
        <Route path="/student" element={<ProtectedRoute role="student"><StudentDashboard /></ProtectedRoute>} />
        <Route path="/student/exam/:attemptId" element={<ProtectedRoute role="student"><ExamRoom /></ProtectedRoute>} />
        <Route path="/student/result/:attemptId" element={<ProtectedRoute role="student"><Result /></ProtectedRoute>} />

        {/* Default redirect */}
        <Route path="/" element={
          user ? (
            user.role === 'admin' ? <Navigate to="/admin" /> : <Navigate to="/student" />
          ) : (
            <Navigate to="/login" />
          )
        } />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
