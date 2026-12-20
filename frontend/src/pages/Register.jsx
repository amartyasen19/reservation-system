import { useState } from 'react'
import { ArrowRight, Compass } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import useAuth from '../context/useAuth.js'

export default function Register() {
  const { register } = useAuth(); const navigate = useNavigate(); const [error, setError] = useState(''); const [busy, setBusy] = useState(false)
  async function submit(event) { event.preventDefault(); setBusy(true); setError(''); const data = new FormData(event.currentTarget); try { await register({ name: data.get('name'), email: data.get('email'), password: data.get('password') }); navigate('/') } catch (err) { setError(err.message) } finally { setBusy(false) } }
  return <main className="auth-page"><section className="auth-modal"><Link className="brand" to="/"><span className="brand-mark"><Compass size={19}/></span><span>wayfarer<span className="brand-dot">.</span></span></Link><div className="section-kicker">YOUR NEXT CHAPTER</div><h2>Come along.</h2><p>Create an account to save your spot.</p>{error && <div className="notice error">{error}</div>}<form onSubmit={submit}><label>Your name<input name="name" minLength="2" maxLength="80" required/></label><label>Email address<input name="email" type="email" required/></label><label>Password<input name="password" type="password" minLength="8" required/></label><button className="reserve-btn" disabled={busy}>{busy ? 'Creating account…' : <>Create account <ArrowRight size={16}/></>}</button></form><Link className="auth-switch" to="/login">Already have an account? Sign in</Link></section></main>
}
