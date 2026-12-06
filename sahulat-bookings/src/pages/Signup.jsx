import { useState } from 'react'
import { supabase } from '../supabaseClient'
import { useNavigate } from 'react-router-dom'

export default function Signup() {
  const [form, setForm] = useState({ full_name: '', email: '', password: '', role: 'customer', phone: '' })
  const navigate = useNavigate()
  const set = (k, v) => setForm({ ...form, [k]: v })

  const signup = async (e) => {
    e.preventDefault()
    const { data, error } = await supabase.auth.signUp({ email: form.email, password: form.password })
    if (error) return alert(error.message)
    const userId = data.user.id
    await supabase.from('profiles').insert({ id: userId, full_name: form.full_name, role: form.role, phone: form.phone })
    if (form.role === 'provider') {
      await supabase.from('providers').insert({ user_id: userId, category: 'Electrician', areas: 'North Karachi', price_min: 500, price_max: 2000, status: 'pending', bio: 'New provider' })
      alert('Provider account Pending hai. Admin approve karega tabhi dikhoge.')
    }
    navigate('/login')
  }

  return (
    <div className="card" style={{ maxWidth: 500, margin: '0 auto' }}>
      <h2>Signup</h2>
      <form onSubmit={signup}>
        <input placeholder="Full Name" onChange={e => set('full_name', e.target.value)} required />
        <input placeholder="Email" onChange={e => set('email', e.target.value)} required />
        <input placeholder="Phone" onChange={e => set('phone', e.target.value)} />
        <input type="password" placeholder="Password" onChange={e => set('password', e.target.value)} required />
        <select onChange={e => set('role', e.target.value)}>
          <option value="customer">Customer</option>
          <option value="provider">Provider</option>
        </select>
        <button style={{ width: '100%' }}>Create Account</button>
      </form>
    </div>
  )
}