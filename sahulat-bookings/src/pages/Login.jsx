import { useState } from 'react'
import { supabase } from '../supabaseClient'
import { useNavigate } from 'react-router-dom'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const navigate = useNavigate()

  const login = async (e) => {
    e.preventDefault()
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) return alert(error.message)
    const { data: profile } = await supabase.from('profiles').select('role').eq('id', data.user.id).single()
    if (profile?.role === 'admin') navigate('/admin')
    else if (profile?.role === 'provider') navigate('/provider')
    else navigate('/customer')
  }

  return (
    <div className="card" style={{ maxWidth: 450, margin: '0 auto' }}>
      <h2>Login</h2>
      <form onSubmit={login}>
        <input placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} required />
        <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} required />
        <button style={{ width: '100%' }}>Login</button>
      </form>
      <p>Demo: customer@test.com / 123456</p>
    </div>
  )
}