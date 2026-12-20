import { useEffect, useState } from 'react'
import { CalendarDays } from 'lucide-react'
import { api } from '../services/api'
import { subscribeCapacity } from '../socket/socket'

export default function AdminDashboard() {
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10)); const [slots, setSlots] = useState([]); const [loading, setLoading] = useState(true); const [error, setError] = useState('')
  useEffect(() => {
    let active = true
    api(`/admin/capacity?date=${date}`).then((data) => { if (active) setSlots(data) }).catch((err) => { if (active) setError(err.message) }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [date])
  useEffect(() => subscribeCapacity((updated) => { if (updated.date === date) setSlots((current) => current.some((item) => item._id === updated._id) ? current.map((item) => item._id === updated._id ? { ...item, ...updated } : item) : [...current, updated]) }), [date])
  const available = slots.reduce((sum, slot) => sum + slot.available, 0); const capacity = slots.reduce((sum, slot) => sum + slot.capacity, 0)

  return <main className="admin-page"><section className="admin-section"><div className="reservation-title"><div><div className="section-kicker">SITE OPERATIONS · LIVE FEED</div><h2>Capacity dashboard.</h2></div><span className="live-label"><span className="live-dot"/> LIVE UPDATES</span></div><div className="dashboard-tools"><label className="date-field"><span className="field-label">FILTER BY DATE</span><span className="input-wrap"><CalendarDays size={17}/><input type="date" value={date} onChange={(event) => setDate(event.target.value)}/></span></label><span className="dashboard-total"><strong>{available}</strong> seats remaining across <strong>{capacity}</strong></span></div>{error && <div className="notice error">{error}</div>}{loading ? <div className="empty-state">Loading capacity…</div> : <div className="capacity-table"><div className="capacity-header"><span>DESTINATION</span><span>TIME</span><span>CAPACITY</span><span>BOOKED</span><span>AVAILABLE</span><span>STATUS</span></div>{slots.map((slot) => <div className="capacity-row" key={slot._id}><strong>{slot.site?.name || 'Site'}</strong><span>{slot.time}</span><span>{slot.capacity}</span><span>{slot.capacity - slot.available}</span><span className="available-cell">{slot.available}</span><span className={`capacity-status ${slot.available === 0 ? 'full' : slot.available < slot.capacity * 0.25 ? 'low' : ''}`}>{slot.available === 0 ? 'Sold out' : slot.available < slot.capacity * 0.25 ? 'Filling fast' : 'Available'}</span></div>)}</div>}</section></main>
}
