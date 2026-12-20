import { useEffect, useMemo, useState } from 'react'
import { Activity, ArrowRight, CalendarDays, Check, Compass, MapPin, Ticket, Users, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import BookingForm from '../components/BookingForm'
import CapacityMatrix from '../components/CapacityMatrix'
import useAuth from '../context/useAuth.js'
import { api } from '../services/api'
import { subscribeCapacity } from '../socket/socket'

const today = new Date().toISOString().slice(0, 10)
const currency = (amount) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount)

export default function Booking() {
  const { user, token } = useAuth()
  const [sites, setSites] = useState([]); const [slots, setSlots] = useState([]); const [reservations, setReservations] = useState([])
  const [siteId, setSiteId] = useState(''); const [date, setDate] = useState(today); const [selectedId, setSelectedId] = useState(''); const [quantity, setQuantity] = useState(2)
  const [loading, setLoading] = useState(true); const [busy, setBusy] = useState(false); const [notice, setNotice] = useState(null)

  useEffect(() => {
    let active = true
    Promise.all([
      api('/sites'),
      api(`/capacity?date=${date}${siteId ? `&site=${siteId}` : ''}`),
      token ? api('/reservations') : Promise.resolve([]),
    ]).then(([siteData, slotData, reservationData]) => {
      if (!active) return
      setSites(siteData); setSlots(slotData); setReservations(reservationData)
      if (!siteId && siteData.length) setSiteId(siteData[0]._id)
    }).catch((error) => { if (active) setNotice({ type: 'error', text: error.message }) }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [date, siteId, token])

  useEffect(() => subscribeCapacity((updated) => {
    if (updated.date !== date) return
    setSlots((current) => current.some((slot) => slot._id === updated._id) ? current.map((slot) => slot._id === updated._id ? { ...slot, ...updated } : slot) : [...current, updated])
  }), [date])

  const visibleSlots = useMemo(() => slots.filter((slot) => !siteId || (slot.site?._id || slot.site) === siteId), [slots, siteId])
  const site = sites.find((item) => item._id === siteId)
  const selectedSlot = visibleSlots.find((slot) => slot._id === selectedId)
  const remaining = visibleSlots.reduce((sum, slot) => sum + slot.available, 0)
  const total = selectedSlot ? selectedSlot.price * quantity : null

  async function submit(event) {
    event.preventDefault()
    if (!token) { setNotice({ type: 'error', text: 'Sign in before reserving your tickets.' }); return }
    setBusy(true); setNotice(null)
    try {
      const reservation = await api('/reservations', { method: 'POST', body: JSON.stringify({ slotId: selectedId, quantity }) })
      setReservations((current) => [reservation, ...current]); setSelectedId('')
      setNotice({ type: 'success', text: `${quantity} tickets reserved. Reference ${reservation.reference}.` })
      const [capacity, ownReservations] = await Promise.all([api(`/capacity?date=${date}&site=${siteId}`), api('/reservations')])
      setSlots(capacity); setReservations(ownReservations)
    } catch (error) { setNotice({ type: 'error', text: error.message }) } finally { setBusy(false) }
  }

  async function cancelReservation(id) {
    setBusy(true)
    try { const result = await api(`/reservations/${id}`, { method: 'DELETE' }); setNotice({ type: 'success', text: result.message }); setReservations((list) => list.map((item) => item._id === id ? { ...item, status: 'cancelled' } : item)) }
    catch (error) { setNotice({ type: 'error', text: error.message }) } finally { setBusy(false) }
  }

  return <div className="app-shell">
    <section className="hero"><div className="hero-image"><div className="hero-overlay"/><div className="hero-copy"><div className="eyebrow light"><span className="eyebrow-line"/> INDIA, THROUGH TIME</div><h1>Make room for<br/><em>wonder.</em></h1><p>Some places stay with you long after you leave.<br/>Find your next unforgettable day out.</p><a href="#explore" className="hero-link">Explore destinations <ArrowRight size={16}/></a></div><div className="hero-caption"><span>01 — 03</span><i/> A journey through India’s living history</div></div><div className="hero-side"><div className="side-label">A LITTLE MORE TIME TRAVEL</div><p>Step into stories written in stone, colour, and quiet centuries.</p><div className="side-stats"><div><strong>03</strong><span>iconic sites</span></div><div><strong>12</strong><span>daily sessions</span></div><div><strong>40</strong><span>seats per slot</span></div></div><span className="side-foot">THOUGHTFUL TRAVEL STARTS HERE</span></div></section>
    {notice && <div className={`notice ${notice.type}`}><span>{notice.type === 'success' ? <Check size={16}/> : <X size={16}/>}</span>{notice.text}<button onClick={() => setNotice(null)} aria-label="Dismiss"><X size={15}/></button></div>}
    <section className="content-grid" id="explore"><div className="booking-column"><div className="section-kicker">THE GOOD PART STARTS HERE <span>✳</span></div><div className="section-heading"><div><h2>Find your moment.</h2><p>Choose a place, pick a time, and let the day unfold.</p></div><span className="step-note">01 <i/> 02 <i/> 03</span></div>
      <CapacityMatrix sites={sites} siteId={siteId} onSelect={(id) => { setSiteId(id); setSelectedId('') }}/>
      <BookingForm date={date} onDateChange={(value) => { setDate(value); setSelectedId('') }} slots={visibleSlots} selected={selectedId} onSelect={setSelectedId} quantity={quantity} onQuantityChange={setQuantity} loading={loading} busy={busy} onSubmit={submit}/>
      {selectedSlot && <p className="price-line">{quantity} × {currency(selectedSlot.price)} <strong>{currency(total)}</strong></p>}
    </div><aside className="summary-column"><div className="summary-card"><div className="summary-top"><div><div className="section-kicker">YOUR DAY, AT A GLANCE</div><h3>A day well spent.</h3></div><span className="ticket-icon"><Ticket size={19}/></span></div><div className="summary-photo"><span>{site?.name || 'Choose a destination'}</span></div><div className="summary-details"><div><span><MapPin size={13}/> DESTINATION</span><strong>{site?.name || 'Not selected yet'}</strong></div><div><span><CalendarDays size={13}/> DATE & TIME</span><strong>{date}{selectedSlot ? ` · ${selectedSlot.time}` : ''}</strong></div><div><span><Users size={13}/> YOUR PARTY</span><strong>{quantity} {quantity === 1 ? 'traveller' : 'travellers'}</strong></div></div><div className="summary-bottom"><span>From a little curiosity<br/>to a day to remember.</span><span className="sun-mark">✳</span></div></div><div className="live-card"><span className="live-dot"/><div><strong>Live availability</strong><span>{remaining} tickets available for this destination</span></div><Activity size={17}/></div></aside></section>
    {user && <section id="book" className="reservations-section"><div className="reservation-title"><div><div className="section-kicker">A LITTLE SOMETHING TO LOOK FORWARD TO</div><h2>{user.role === 'admin' ? 'Recent reservations.' : 'Your reservations.'}</h2></div><span className="reservation-count">{reservations.length.toString().padStart(2, '0')} BOOKINGS</span></div>{reservations.length ? <div className="reservation-list">{reservations.map((reservation) => <article className="reservation-row" key={reservation._id}><span className="reservation-icon"><Ticket size={18}/></span><div className="reservation-main"><strong>{reservation.slot?.site?.name || 'Cultural site'}</strong><span>{reservation.slot?.date} · {reservation.slot?.time} · {reservation.quantity} tickets{user.role === 'admin' && reservation.user?.name ? ` · ${reservation.user.name}` : ''}</span><small>REF {reservation.reference}</small></div><span className={`status status-${reservation.status}`}>{reservation.status}</span>{reservation.status === 'confirmed' && <button className="cancel-btn" disabled={busy} onClick={() => cancelReservation(reservation._id)}>Cancel</button>}</article>)}</div> : <div className="empty-state">Your next story is waiting to be booked. Choose a destination above to get started.</div>}</section>}
    <footer><Link className="brand footer-brand" to="/"><span className="brand-mark"><Compass size={17}/></span><span>wayfarer<span className="brand-dot">.</span></span></Link><span>GO A LITTLE FURTHER. COME BACK A LITTLE DIFFERENT.</span><span>© 2026 WAYFARER TRAVEL CO.</span></footer>
  </div>
}
