import { useState } from 'react'
import { ArrowRight, Compass } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import useAuth from '../context/useAuth.js'

export default function Login() {
  const { signIn } = useAuth(); const navigate = useNavigate(); const [error, setError] = useState(''); const [busy, setBusy] = useState(false)
  async function submit(event) { event.preventDefault(); setBusy(true); setError(''); const data = new FormData(event.currentTarget); try { await signIn({ email: data.get('email'), password: data.get('password') }); navigate('/') } catch (err) { setError(err.message) } finally { setBusy(false) } }
  return <main className="auth-page"><section className="auth-modal"><Link className="brand" to="/"><span className="brand-mark"><Compass size={19}/></span><span>wayfarer<span className="brand-dot">.</span></span></Link><div className="section-kicker">YOUR NEXT CHAPTER</div><h2>Welcome back.</h2><p>Sign in to reserve a spot and manage your plans.</p>{error && <div className="notice error">{error}</div>}<form onSubmit={submit}><label>Email address<input name="email" type="email" required/></label><label>Password<input name="password" type="password" minLength="8" required/></label><button className="reserve-btn" disabled={busy}>{busy ? 'Signing in…' : <>Sign in <ArrowRight size={16}/></>}</button></form><Link className="auth-switch" to="/register">New to Wayfarer? Create an account</Link></section></main>
}
