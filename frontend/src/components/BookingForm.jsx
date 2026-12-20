import { ArrowRight, CalendarDays, ChevronDown, Minus, Plus, ShieldCheck } from 'lucide-react'

export default function BookingForm({ date, onDateChange, slots, selected, onSelect, quantity, onQuantityChange, loading, busy, onSubmit }) {
  return <>
    <div className="form-row"><label className="date-field"><span className="field-label">YOUR VISIT</span><span className="input-wrap"><CalendarDays size={17}/><input type="date" min={new Date().toISOString().slice(0, 10)} value={date} onChange={(event) => onDateChange(event.target.value)}/><ChevronDown size={15}/></span></label>
      <div className="slot-field"><span className="field-label">PICK A TIME</span><div className="time-grid">{loading ? <span className="muted">Loading times…</span> : slots.length === 0 ? <span className="muted">No sessions on this date.</span> : slots.map((slot) => <button key={slot._id} type="button" disabled={!slot.available} className={`time-option ${selected === slot._id ? 'active' : ''} ${!slot.available ? 'sold-out' : ''}`} onClick={() => onSelect(slot._id)}><span>{slot.time}</span><small>{slot.available ? `${slot.available} left` : 'Sold out'}</small></button>)}</div></div>
    </div>
    <form className="checkout" onSubmit={onSubmit}><div className="quantity-control"><span className="field-label">TICKETS</span><div className="qty-stepper"><button type="button" onClick={() => onQuantityChange(Math.max(1, quantity - 1))} aria-label="Remove one ticket"><Minus size={14}/></button><strong>{String(quantity).padStart(2, '0')}</strong><button type="button" onClick={() => onQuantityChange(Math.min(10, quantity + 1))} aria-label="Add one ticket"><Plus size={14}/></button></div></div>
      <button className="reserve-btn" disabled={!selected || busy}>{busy ? 'Processing…' : <>Reserve your tickets <ArrowRight size={16}/></>}</button></form>
    <div className="secure-note"><ShieldCheck size={14}/> Your spot is confirmed when the reservation is complete.</div>
  </>
}
