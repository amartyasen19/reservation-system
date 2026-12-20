import { Check, MapPin } from 'lucide-react'

export default function CapacityMatrix({ sites, siteId, onSelect }) {
  return <>
    <div className="field-label">CHOOSE A DESTINATION</div>
    <div className="site-grid">{sites.map((site, index) => <button key={site._id} className={`site-card ${siteId === site._id ? 'selected' : ''}`} onClick={() => onSelect(site._id)}>
      <div className={`site-art art-${index % 3}`}><span className="art-number">0{index + 1}</span><span className="art-symbol">{['◈', '⌂', '◌'][index % 3]}</span></div>
      <div className="site-info"><span className="site-location"><MapPin size={12}/> {site.location}</span><strong>{site.name}</strong><span className="site-description">{site.description}</span></div>
      <span className="radio-mark">{siteId === site._id && <Check size={12}/>}</span>
    </button>)}</div>
  </>
}
