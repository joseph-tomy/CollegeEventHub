// Simple auth tester for backend register/login
// Usage: node tools/test-auth.js

const base = 'http://localhost:5000/api';

async function post(path, body){
  try{
    const res = await fetch(base+path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    const text = await res.text();
    let json;
    try{ json = JSON.parse(text); } catch(e){ json = text; }
    console.log(path, 'status=', res.status, 'body=', json);
    return { status: res.status, body: json };
  } catch(err){
    console.error(path, 'error=', err.message);
    throw err;
  }
}

(async ()=>{
  try{
    console.log('Testing register...');
    const u = `testuser_${Date.now()}`;
    const email = `${u}@example.com`;
    await post('/auth/register', { username: u, email, password: 'password123' });

    console.log('Testing login with username...');
    await post('/auth/login', { identifier: u, password: 'password123' });

    console.log('Testing login with email...');
    await post('/auth/login', { identifier: email, password: 'password123' });
  } catch(err){
    console.error('Test failed:', err);
  }
})();