import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { ModalProvider } from './context/ModalContext'
import { ThemeProvider } from './context/ThemeContext'
import ProtectedRoute from './components/ProtectedRoute'
import Layout from './components/Layout'
import Modal from './components/Modal'

// Pages
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Mentors from './pages/Mentors'
import MentorApplication from './pages/MentorApplication'
import PendingMentors from './pages/PendingMentors'
import Sessions from './pages/Sessions'
import BookSession from './pages/BookSession'
import Groups from './pages/Groups'
import CreateGroup from './pages/CreateGroup'
import GroupDetail from './pages/GroupDetail'
import Reviews from './pages/Reviews'
import Profile from './pages/Profile'
import Users from './pages/Users'

function App() {
  return (
    <ThemeProvider>
    <AuthProvider>
      <ModalProvider>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          {/* Protected Routes */}
          <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/mentors" element={<Mentors />} />
              <Route path="/mentors/apply" element={<MentorApplication />} />
              <Route path="/mentors/pending" element={<PendingMentors />} />
              <Route path="/sessions" element={<Sessions />} />
              <Route path="/sessions/book" element={<BookSession />} />
              <Route path="/groups" element={<Groups />} />
              <Route path="/groups/create" element={<CreateGroup />} />
              <Route path="/groups/:id" element={<GroupDetail />} />
              <Route path="/reviews" element={<Reviews />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/users" element={<Users />} />
            </Route>
          </Route>
          
          {/* Default redirect */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
        <Modal />
      </ModalProvider>
    </AuthProvider>
    </ThemeProvider>
  )
}

export default App
