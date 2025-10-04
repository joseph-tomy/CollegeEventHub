// E2E script: register admin, student, coordinator; admin creates event; student registers
const base = 'http://localhost:5000/api'

async function post(path, body, token){
  const res = await fetch(base+path, { method:'POST', headers: { 'Content-Type':'application/json', ...(token?{ Authorization:`Bearer ${token}`}: {}) }, body: JSON.stringify(body) })
  const data = await res.json().catch(()=>null)
  return { status: res.status, data }
}

async function login(identifier, password){
  const res = await post('/auth/login', { identifier, password })
  return res
}

;(async()=>{
  try{
    const adminUser = 'admin_'+Date.now()
    const studentUser = 'student_'+Date.now()
    const coordUser = 'coord_'+Date.now()

    console.log('Registering admin...')
    console.log(await post('/auth/register', { username: adminUser, email: adminUser+'@ex.com', password:'pass1234', role:'admin' }))
    console.log('Registering student...')
    console.log(await post('/auth/register', { username: studentUser, email: studentUser+'@ex.com', password:'pass1234', role:'student' }))
    console.log('Registering coord...')
    console.log(await post('/auth/register', { username: coordUser, email: coordUser+'@ex.com', password:'pass1234', role:'coordinator' }))

    console.log('Login admin...')
    const a = await login(adminUser, 'pass1234')
    console.log(a)
    const adminToken = a.data?.token

    console.log('Create event as admin...')
    const ev = await post('/events', { title:'E2E Event', description:'desc', date: new Date().toISOString(), location:'Hall' }, adminToken)
    console.log(ev)
    const eventId = ev.data?._id

    console.log('Login student...')
    const s = await login(studentUser, 'pass1234')
    const studentToken = s.data?.token
    console.log('Student register for event...')
    const reg = await post(`/events/${eventId}/register`, {}, studentToken)
    console.log(reg)

  }catch(err){ console.error(err) }
})();
