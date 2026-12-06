import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'
import { Link } from 'react-router-dom'

export default function Home() {
  const [providers, setProviders] = useState([])
  const [category, setCategory] = useState('')
  const [area, setArea] = useState('')

  const load = async () => {
    let q = supabase.from('providers').select('*, profiles(full_name)').eq('status', 'approved')
    if (category) q = q.eq('category', category)
    if (area) q = q.ilike('areas', `%${area}%`)
    const { data } = await q
    setProviders(data || [])
  }

  useEffect(() => { load() }, [category, area])

  return (
    <>
      <div className="hero">
        <h1>Pakistan ka Super App — Sahulat</h1>
        <p>Plumber, Electrician, Tutor, Doctor — sab ek jagah. North Karachi se Clifton tak.</p>
        <Link to="/signup"><button style={{ background: 'white', color: '#0a7a5c' }}>Book a Service</button></Link>
      </div>

      <div className="flex">
        <select value={category} onChange={e => setCategory(e.target.value)}>
          <option value="">All Categories</option>
          <option>Plumber</option><option>Electrician</option><option>AC Technician</option>
          <option>Cleaner</option><option>Tutor</option><option>Beautician</option>
        </select>
        <input placeholder="Area likho: North Karachi, Gulshan..." value={area} onChange={e => setArea(e.target.value)} />
      </div>

      <h2>Approved Providers ({providers.length})</h2>
      <div className="grid">
        {providers.map(p => (
          <div key={p.id} className="card">
            <h3>{p.profiles?.full_name}</h3>
            <p>{p.category} • {p.areas}</p>
            <p>Rs {p.price_min} - Rs {p.price_max} • ⭐ {p.rating || 'New'}</p>
            <p>{p.bio}</p>
            <Link to="/customer"><button>Book Now</button></Link>
          </div>
        ))}
      </div>
      {providers.length === 0 && <p>Abhi koi approved provider nahi hai. Admin se approve karwao.</p>}
    </>
  )
}