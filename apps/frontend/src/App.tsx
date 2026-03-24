import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Layout } from './components/Layout';
import { Login } from './pages/Login';
import { DashboardHome } from './pages/DashboardHome';
import { StudentDashboard } from './pages/StudentDashboard';
import { InstructorGrades } from './pages/InstructorGrades';
import { InstructorStudents } from './pages/InstructorStudents';
import { InstructorClassStanding } from './pages/InstructorClassStanding';
import { CoordinatorDashboard } from './pages/CoordinatorDashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { SuperAdminDashboard } from './pages/SuperAdminDashboard';
import { CurriculumManagement } from './pages/CurriculumManagement';
import { StudentRegistration } from './pages/StudentRegistration';
import { SuperAdminScheduling } from './pages/SuperAdminScheduling';
import { RegistrarAddStudent, RegistrarEnrollStudent, RegistrarManageCourse, RegistrarAssignInstructor } from './pages/RegistrarDashboard';
import { AdminAcademicStanding } from './pages/AdminAcademicStanding';
import { TranscriptView } from './pages/TranscriptView';
import { StudentTracking } from './pages/StudentTracking';
import { AdminTracking } from './pages/AdminTracking';

// ProtectedRoute ensures the user is logged in and has the right role if specified
const ProtectedRoute: React.FC<{ children: React.ReactNode, allowedRoles?: string[] }> = ({ children, allowedRoles }) => {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (allowedRoles && user && !allowedRoles.includes(user.role)) return <Navigate to="/" replace />;

  return <>{children}</>;
};

const AppContent: React.FC = () => {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route element={<Layout />}>
          <Route path="/" element={<DashboardHome />} />

          <Route path="/student/grades" element={<ProtectedRoute allowedRoles={['student']}><StudentDashboard /></ProtectedRoute>} />
          <Route path="/student/progress" element={<ProtectedRoute allowedRoles={['student']}><StudentTracking /></ProtectedRoute>} />
          
          <Route path="/instructor/grades" element={<ProtectedRoute allowedRoles={['instructor']}><InstructorGrades /></ProtectedRoute>} />
          <Route path="/instructor/students" element={<ProtectedRoute allowedRoles={['instructor']}><InstructorStudents /></ProtectedRoute>} />
          <Route path="/instructor/standing" element={<ProtectedRoute allowedRoles={['instructor']}><InstructorClassStanding /></ProtectedRoute>} />

          <Route path="/coordinator/approvals" element={<ProtectedRoute allowedRoles={['coordinator']}><CoordinatorDashboard /></ProtectedRoute>} />
          <Route path="/admin/reports" element={<ProtectedRoute allowedRoles={['vice_dean', 'dean', 'vpaa', 'coordinator']}><AdminDashboard /></ProtectedRoute>} />
          <Route path="/superadmin/dashboard" element={<ProtectedRoute allowedRoles={['super_admin']}><SuperAdminDashboard /></ProtectedRoute>} />
          <Route path="/superadmin/curriculum" element={<ProtectedRoute allowedRoles={['super_admin']}><CurriculumManagement /></ProtectedRoute>} />
          <Route path="/superadmin/register-student" element={<ProtectedRoute allowedRoles={['super_admin']}><StudentRegistration /></ProtectedRoute>} />
          <Route path="/superadmin/scheduling" element={<ProtectedRoute allowedRoles={['super_admin']}><SuperAdminScheduling /></ProtectedRoute>} />
          <Route path="/registrar/add-student" element={<ProtectedRoute allowedRoles={['registrar']}><RegistrarAddStudent /></ProtectedRoute>} />
          <Route path="/registrar/enroll" element={<ProtectedRoute allowedRoles={['registrar']}><RegistrarEnrollStudent /></ProtectedRoute>} />
          <Route path="/registrar/manage-course" element={<ProtectedRoute allowedRoles={['registrar']}><RegistrarManageCourse /></ProtectedRoute>} />
          <Route path="/registrar/assign-instructor" element={<ProtectedRoute allowedRoles={['registrar']}><RegistrarAssignInstructor /></ProtectedRoute>} />
          <Route path="/admin/progress" element={<ProtectedRoute allowedRoles={['registrar', 'vice_dean', 'dean', 'vpaa', 'super_admin']}><AdminTracking /></ProtectedRoute>} />
          <Route path="/admin/academic-standing" element={<ProtectedRoute allowedRoles={['registrar', 'vice_dean', 'dean', 'vpaa', 'super_admin']}><AdminAcademicStanding /></ProtectedRoute>} />
          <Route path="/transcript/:studentId" element={<ProtectedRoute allowedRoles={['student', 'registrar', 'vice_dean', 'dean', 'vpaa', 'super_admin']}><TranscriptView /></ProtectedRoute>} />
        </Route>
      </Routes>
    </Router>
  );
};

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
