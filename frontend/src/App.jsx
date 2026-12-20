import { Navigate, Route, Routes } from 'react-router-dom'
import Navbar from './components/Navbar'
import useAuth from './context/useAuth.js'
import AdminDashboard from './pages/AdminDashboard'
import Booking from './pages/Booking'
import Login from './pages/Login'
import Register from './pages/Register'
import './App.css'

function AdminRoute() {
  const { user } = useAuth()
  return user?.role === 'admin' ? <AdminDashboard/> : <Navigate to="/login" replace/>
}

export default function App() {
  return <><Navbar/><Routes><Route path="/" element={<Booking/>}/><Route path="/login" element={<Login/>}/><Route path="/register" element={<Register/>}/><Route path="/admin" element={<AdminRoute/>}/><Route path="*" element={<Navigate to="/" replace/>}/></Routes></>
}
