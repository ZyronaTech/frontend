import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { HOME } from './store/authSlice'
import ProtectedRoute from './components/layout/ProtectedRoutes'
import UserLayout from './components/layout/UserLayout'
import Layout from './components/Layout'
import Login from './pages/auth/Login'
import Home from './pages/user/Home'
import Report from './pages/user/Report'
import Track from './pages/user/Track'
import Notifications from './pages/user/Notifications'
import Tasks from './pages/serviceman/Tasks'
import TaskDetail from './pages/serviceman/TaskDetail'
import Dashboard from './pages/admin/Dashboard'
import ComplaintDetail from './pages/admin/ComplaintDetail'

export default function App() {
  const role = useSelector(s => s.auth.user?.role)
  const home = <Navigate to={HOME[role] || '/login'} replace />
  return <BrowserRouter><Routes>
    <Route path="/login" element={<Login />} />
    <Route element={<ProtectedRoute role="citizen" />}><Route element={<UserLayout />}>
      <Route path="/dashboard" element={<Home />} />
      <Route path="/report" element={<Report />} />
      <Route path="/track" element={<Track />} />
      <Route path="/notifications" element={<Notifications />} />
    </Route></Route>
    <Route element={<ProtectedRoute role="serviceman" />}><Route element={<Layout />}>
      <Route path="/tasks" element={<Tasks />} />
      <Route path="/tasks/:id" element={<TaskDetail />} />
    </Route></Route>
    <Route element={<ProtectedRoute role="admin" />}><Route element={<Layout />}>
      <Route path="/admin" element={<Dashboard />} />
      <Route path="/admin/complaints/:id" element={<ComplaintDetail />} />
    </Route></Route>
    <Route path="*" element={home} />
  </Routes></BrowserRouter>
}
