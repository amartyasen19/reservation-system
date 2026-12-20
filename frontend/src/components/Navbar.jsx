import { ArrowRight, Compass, LogOut } from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'
import useAuth from '../context/useAuth.js'

export default function Navbar() {
  const { user, signOut } = useAuth()
  return <header className="topbar">
    <Link className="brand" to="/"><span className="brand-mark"><Compass size={19}/></span><span>wayfarer<span className="brand-dot">.</span></span></Link>
    <nav><NavLink to="/" end className={({ isActive }) => isActive ? 'nav-active' : ''}>Explore</NavLink>{user && <a href="/#book">My booking</a>}{user?.role === 'admin' && <NavLink to="/admin" className={({ isActive }) => isActive ? 'nav-active' : ''}>Dashboard</NavLink>}</nav>
    <div className="top-actions">{user ? <><span className="user-chip"><span className="avatar">{user.name?.[0] || 'G'}</span><span className="user-name">{user.name}</span>{user.role === 'admin' && <span className="admin-tag">ADMIN</span>}</span><button className="icon-btn" title="Sign out" onClick={signOut}><LogOut size={17}/></button></> : <Link className="login-btn" to="/login">Sign in <ArrowRight size={15}/></Link>}</div>
  </header>
}
