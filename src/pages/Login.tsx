import { useState, type FormEvent } from 'react'
import { DEMO_ACCOUNTS } from '../lib/demoSupabase'
import { isDemoMode, supabase } from '../lib/supabase'

// Tautan undangan/reset yang kedaluwarsa kembali dengan error di hash URL
const LINK_ERROR = new URLSearchParams(window.location.hash.slice(1)).get('error_description')

// Akun dibuat Developer lewat undangan; tidak ada pendaftaran mandiri.
export function Login() {
  const [email, setEmail] = useState(isDemoMode ? DEMO_ACCOUNTS[0].email : '')
  const [password, setPassword] = useState(isDemoMode ? 'demo-ops' : '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(LINK_ERROR ? 'Tautan sudah kedaluwarsa. Hubungi developer untuk mengatur ulang kata sandi.' : '')
  const [info, setInfo] = useState('')

  async function signIn(targetEmail: string, targetPassword: string) {
    setBusy(true)
    setError('')
    setInfo('')
    const { error: authError } = await supabase.auth.signInWithPassword({
      email: targetEmail,
      password: targetPassword,
    })
    if (authError) setError('Email atau kata sandi salah.')
    setBusy(false)
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    await signIn(email, password)
  }

  return (
    <main className="login">
      <form onSubmit={handleSubmit}>
        <h1 className="logo">
          <picture><source srcSet="/hone-wordmark-white.svg" media="(prefers-color-scheme: dark)" /><img src="/hone-wordmark-black.svg" width="240" height="69" alt="H One Monitoring Apps" /></picture>
        </h1>
        {isDemoMode && (
          <div style={{ marginBottom: 14, padding: '10px 12px', borderRadius: 12, border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(255,255,255,0.08)', fontSize: 13 }}>
            <strong style={{ display: 'block', marginBottom: 6 }}>Mode Demo Interaktif (4 Peran)</strong>
            <div style={{ display: 'grid', gap: 6 }}>
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.id}
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    setEmail(acc.email)
                    setPassword('demo-ops')
                    void signIn(acc.email, 'demo-ops')
                  }}
                  style={{
                    textAlign: 'left',
                    padding: '8px 10px',
                    borderRadius: 10,
                    border: '1px solid rgba(128,128,128,0.35)',
                    background: 'transparent',
                    color: 'inherit',
                    cursor: 'pointer',
                  }}
                >
                  <div style={{ fontWeight: 700, fontSize: 13 }}>{acc.label}</div>
                  <div style={{ opacity: 0.8, fontSize: 11 }}>{acc.full_name} · {acc.desc}</div>
                </button>
              ))}
            </div>
          </div>
        )}
        <label className="field" htmlFor="email">Email</label>
        <input id="email" type="email" autoComplete="username" required value={email}
          onChange={(e) => setEmail(e.target.value)} />
        <label className="field" htmlFor="password">Kata sandi</label>
        <input id="password" type="password" autoComplete="current-password" required value={password}
          onChange={(e) => setPassword(e.target.value)} />
        {error && <p className="error">{error}</p>}
        {info && <p className="hint">{info}</p>}
        <button type="submit" className="primary" disabled={busy}>
          {busy ? 'Masuk…' : 'Masuk'}
        </button>
        <p className="hint">
          {isDemoMode ? 'Kata sandi demo: demo-ops (atau klik peran di atas).' : 'Lupa kata sandi? Hubungi developer untuk mengatur ulang.'}
        </p>
      </form>
    </main>
  )
}
