'use client';
import { useState } from 'react';

export default function AuthPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [token, setToken] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function call(path: string, body: any) {
    setMessage(null);
    const res = await fetch(`/api${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed');
    return data;
  }

  const onRegister = async () => {
    try {
      const data = await call('/auth/register', { name, email, password });
      setToken(data.token);
      setMessage('Registered successfully');
    } catch (e: any) {
      setMessage(e.message);
    }
  };

  const onLogin = async () => {
    try {
      const data = await call('/auth/login', { email, password });
      setToken(data.token);
      setMessage('Logged in');
    } catch (e: any) {
      setMessage(e.message);
    }
  };

  return (
    <div>
      <h1>Auth</h1>
      <div style={{ display: 'grid', gap: 8, maxWidth: 360 }}>
        <input placeholder="Name (register)" value={name} onChange={e => setName(e.target.value)} />
        <input placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} />
        <input placeholder="Password" type="password" value={password} onChange={e => setPassword(e.target.value)} />
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={onRegister}>Register</button>
          <button onClick={onLogin}>Login</button>
        </div>
        {token && <textarea readOnly value={token} rows={3} />}
        {message && <p>{message}</p>}
      </div>
    </div>
  );
}
