import { useMemo, useState } from 'react'
import AuthContext from './authContext'
import { api } from '../services/api'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => { try { return JSON.parse(localStorage.getItem('reservation-user')) } catch { return null } })
  const [token, setToken] = useState(() => localStorage.getItem('reservation-token') || '')

  async function signIn(credentials) {
    const result = await api('/auth/login', { method: 'POST', body: JSON.stringify(credentials) })
    localStorage.setItem('reservation-token', result.token); localStorage.setItem('reservation-user', JSON.stringify(result.user))
    setToken(result.token); setUser(result.user); return result.user
  }
  async function register(details) {
    const result = await api('/auth/register', { method: 'POST', body: JSON.stringify(details) })
    localStorage.setItem('reservation-token', result.token); localStorage.setItem('reservation-user', JSON.stringify(result.user))
    setToken(result.token); setUser(result.user); return result.user
  }
  function signOut() { localStorage.removeItem('reservation-token'); localStorage.removeItem('reservation-user'); setToken(''); setUser(null) }
  const value = useMemo(() => ({ user, token, signIn, register, signOut }), [user, token])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
