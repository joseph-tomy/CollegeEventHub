import React, { useState, useEffect } from 'react'
import Student from './Student'
import Admin from './Admin'
import Coordinator from './Coordinator'

const API_BASE = import.meta.env.VITE_API_BASE || '/api'

function useAuth() {
  const [token, setToken] = useState(localStorage.getItem('token') || null)

  const saveToken = (t) => {
    setToken(t)
    if (t) localStorage.setItem('token', t)
    else localStorage.removeItem('token')
  }

  const authFetch = (url, opts = {}) => {
    const headers = opts.headers || {}
    if (token) headers['Authorization'] = `Bearer ${token}`
    return fetch(url, { ...opts, headers })
  }

  return { token, saveToken, authFetch }
}

export default function App(){
  const { token, saveToken, authFetch } = useAuth()
  const [profile, setProfile] = useState(null)
  const [view, setView] = useState(token ? 'events' : 'login')

  useEffect(()=> setView(token ? 'events' : 'login'), [token])

  useEffect(() => {
    if (token) {
      // fetch profile
      fetch('/api/auth/me', { headers: { Authorization: `Bearer ${token}` } })
        .then(r => r.json())
        .then(data => setProfile(data))
        .catch(() => setProfile(null))
    } else {
      setProfile(null)
    }
  }, [token])

  return (
    <div className="container">
      <h1>College Event Hub</h1>
      <nav>
        {!token && (
          <>
            <button onClick={() => setView('login')}>Login</button>
            <button onClick={() => setView('register')}>Register</button>
          </>
        )}
        {token && (
          <>
            <button onClick={() => setView('events')}>Events</button>
            <button onClick={() => { saveToken(null); setView('login') }}>Logout</button>
          </>
        )}
      </nav>

      <main>
        {view === 'login' && <Login saveToken={saveToken} setView={setView} />}
        {view === 'register' && <Register setView={setView} />}
        {token && profile && profile.role === 'student' && <Student profile={profile} authFetch={authFetch} />}
        {token && profile && profile.role === 'admin' && <Admin profile={profile} authFetch={authFetch} />}
        {token && profile && profile.role === 'coordinator' && <Coordinator profile={profile} authFetch={authFetch} />}
        {!token && view === 'events' && <Events authFetch={authFetch} />}
      </main>
    </div>
  )
}

function Register({ setView }){
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('student')
  const [message, setMessage] = useState(null)

  const submit = async (e) =>{
    e.preventDefault()
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, email, password, role })
    })
    const body = await res.json()
    if(res.ok){
      setMessage({ type: 'success', text: body.message || 'Registered' })
      setTimeout(()=> setView('login'), 1000)
    } else {
      setMessage({ type: 'error', text: body.error || 'Error' })
    }
  }

  return (
    <form onSubmit={submit} className="card">
      <h2>Register</h2>
      {message && <div className={`msg ${message.type}`}>{message.text}</div>}
      <label>Username<input value={username} onChange={e=> setUsername(e.target.value)} /></label>
      <label>Email (optional)<input value={email} onChange={e=> setEmail(e.target.value)} /></label>
      <label>Role<select value={role} onChange={e=> setRole(e.target.value)}>
        <option value="student">Student</option>
        <option value="coordinator">Coordinator</option>
        <option value="admin">Admin</option>
      </select></label>
      <label>Password<input type="password" value={password} onChange={e=> setPassword(e.target.value)} /></label>
      <button type="submit">Register</button>
    </form>
  )
}

function Login({ saveToken, setView }){
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState(null)

  const submit = async (e) =>{
    e.preventDefault()
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier, password })
    })
    const body = await res.json()
    if(res.ok && body.token){
      saveToken(body.token)
      setView('events')
    } else {
      setMessage({ type: 'error', text: body.error || 'Login failed' })
    }
  }

  return (
    <form onSubmit={submit} className="card">
      <h2>Login</h2>
      {message && <div className={`msg ${message.type}`}>{message.text}</div>}
      <label>Username or Email<input value={identifier} onChange={e=> setIdentifier(e.target.value)} /></label>
      <label>Password<input type="password" value={password} onChange={e=> setPassword(e.target.value)} /></label>
      <button type="submit">Login</button>
    </form>
  )
}

function Events({ authFetch }){
  const [events, setEvents] = useState([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [location, setLocation] = useState('')
  const [date, setDate] = useState('')
  const [msg, setMsg] = useState(null)

  const load = async () =>{
    const res = await authFetch(`${API_BASE}/events`)
    if(res.ok){
      const data = await res.json()
      setEvents(data)
    } else {
      setMsg({ type:'error', text: 'Failed to load events' })
    }
  }

  useEffect(()=>{ load() }, [])

  // helper to register for event
  const registerFor = async (id) =>{
    const res = await authFetch(`${API_BASE}/events/${id}/register`, { method: 'POST' })
    const body = await res.json()
    if(res.ok){
      setMsg({ type:'success', text: body.message || 'Registered' })
    } else {
      setMsg({ type:'error', text: body.error || 'Registration failed' })
    }
  }

  const submit = async (e) =>{
    e.preventDefault()
    const res = await authFetch(`${API_BASE}/events`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, description, date, location })
    })
    const body = await res.json()
    if(res.ok){
      setEvents(prev => [body, ...prev])
      setTitle(''); setDescription(''); setLocation(''); setDate('')
      setMsg({ type:'success', text: 'Event created' })
    } else {
      setMsg({ type:'error', text: body.error || 'Could not create event' })
    }
  }

  return (
    <div>
      <h2>Events</h2>
      {msg && <div className={`msg ${msg.type}`}>{msg.text}</div>}

      <form onSubmit={submit} className="card">
        <h3>Create Event</h3>
        <label>Title<input value={title} onChange={e=> setTitle(e.target.value)} /></label>
        <label>Description<input value={description} onChange={e=> setDescription(e.target.value)} /></label>
        <label>Location<input value={location} onChange={e=> setLocation(e.target.value)} /></label>
        <label>Date<input type="date" value={date} onChange={e=> setDate(e.target.value)} /></label>
        <button type="submit">Create</button>
      </form>

      <ul className="events">
        {events.map(ev => (
          <li key={ev._id} className="card">
            <h4>{ev.title}</h4>
            <p>{ev.description}</p>
            <p><strong>When:</strong> {ev.date ? (new Date(ev.date)).toLocaleDateString() : 'TBD'}</p>
            <p><strong>Where:</strong> {ev.location}</p>
            <p className="muted">Created by: {ev.createdBy?.username || 'Unknown'}</p>
            <div style={{marginTop:8}}>
              <button onClick={()=> registerFor(ev._id)}>Register</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
