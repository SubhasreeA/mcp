import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import SidebarLayout from './components/SidebarLayout';

// Auth Pages
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import Profile from './pages/Profile';

// Admin Pages
import AdminDashboard from './pages/AdminDashboard';
import AdminStudents from './pages/AdminStudents';
import AdminMentors from './pages/AdminMentors';
import AdminMilestones from './pages/AdminMilestones';
import AdminAudit from './pages/AdminAudit';

// Mentor Pages
import MentorDashboard from './pages/MentorDashboard';
import MentorReviews from './pages/MentorReviews';
import MentorFeedback from './pages/MentorFeedback';
import MentorMeetings from './pages/MentorMeetings';
import MentorDocuments from './pages/MentorDocuments';
import MentorMilestones from './pages/MentorMilestones';

// Student Pages
import StudentDashboard from './pages/StudentDashboard';
import StudentTeam from './pages/StudentTeam';
import StudentProject from './pages/StudentProject';
import StudentProgress from './pages/StudentProgress';
import StudentDocuments from './pages/StudentDocuments';
import StudentMeetings from './pages/StudentMeetings';
import StudentFeedback from './pages/StudentFeedback';
import StudentCertificate from './pages/StudentCertificate';
import VerifyCertificate from './pages/VerifyCertificate';

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/verify-certificate/:id" element={<VerifyCertificate />} />

          {/* Protected Admin Routes */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['Admin']}>
                <SidebarLayout>
                  <AdminDashboard />
                </SidebarLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/students"
            element={
              <ProtectedRoute allowedRoles={['Admin']}>
                <SidebarLayout>
                  <AdminStudents />
                </SidebarLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/mentors"
            element={
              <ProtectedRoute allowedRoles={['Admin']}>
                <SidebarLayout>
                  <AdminMentors />
                </SidebarLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/milestones"
            element={
              <ProtectedRoute allowedRoles={['Admin']}>
                <SidebarLayout>
                  <AdminMilestones />
                </SidebarLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/audit"
            element={
              <ProtectedRoute allowedRoles={['Admin']}>
                <SidebarLayout>
                  <AdminAudit />
                </SidebarLayout>
              </ProtectedRoute>
            }
          />

          {/* Protected Mentor Routes */}
          <Route
            path="/mentor"
            element={
              <ProtectedRoute allowedRoles={['Mentor']}>
                <SidebarLayout>
                  <MentorDashboard />
                </SidebarLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/mentor/reviews"
            element={
              <ProtectedRoute allowedRoles={['Mentor']}>
                <SidebarLayout>
                  <MentorReviews />
                </SidebarLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/mentor/feedback"
            element={
              <ProtectedRoute allowedRoles={['Mentor']}>
                <SidebarLayout>
                  <MentorFeedback />
                </SidebarLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/mentor/meetings"
            element={
              <ProtectedRoute allowedRoles={['Mentor']}>
                <SidebarLayout>
                  <MentorMeetings />
                </SidebarLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/mentor/documents"
            element={
              <ProtectedRoute allowedRoles={['Mentor']}>
                <SidebarLayout>
                  <MentorDocuments />
                </SidebarLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/mentor/milestones"
            element={
              <ProtectedRoute allowedRoles={['Mentor']}>
                <SidebarLayout>
                  <MentorMilestones />
                </SidebarLayout>
              </ProtectedRoute>
            }
          />

          {/* Protected Student Routes */}
          <Route
            path="/student"
            element={
              <ProtectedRoute allowedRoles={['Student']}>
                <SidebarLayout>
                  <StudentDashboard />
                </SidebarLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/team"
            element={
              <ProtectedRoute allowedRoles={['Student']}>
                <SidebarLayout>
                  <StudentTeam />
                </SidebarLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/project"
            element={
              <ProtectedRoute allowedRoles={['Student']}>
                <SidebarLayout>
                  <StudentProject />
                </SidebarLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/progress"
            element={
              <ProtectedRoute allowedRoles={['Student']}>
                <SidebarLayout>
                  <StudentProgress />
                </SidebarLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/documents"
            element={
              <ProtectedRoute allowedRoles={['Student']}>
                <SidebarLayout>
                  <StudentDocuments />
                </SidebarLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/meetings"
            element={
              <ProtectedRoute allowedRoles={['Student']}>
                <SidebarLayout>
                  <StudentMeetings />
                </SidebarLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/feedback"
            element={
              <ProtectedRoute allowedRoles={['Student']}>
                <SidebarLayout>
                  <StudentFeedback />
                </SidebarLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/certificate"
            element={
              <ProtectedRoute allowedRoles={['Student']}>
                <SidebarLayout>
                  <StudentCertificate />
                </SidebarLayout>
              </ProtectedRoute>
            }
          />

          {/* Shared Profile Settings Route */}
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <SidebarLayout>
                  <Profile />
                </SidebarLayout>
              </ProtectedRoute>
            }
          />

          {/* Fallback Redirect */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;
