import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api/client'

type LearnerSession = { user: { id: number; name: string; email: string; mustChangePassword: boolean } }

export default function Login() {
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setBusy(true)
    const form = new FormData(event.currentTarget)
    try {
      const session = await api<LearnerSession>('/auth/learner/login', {
        method: 'POST',
        body: JSON.stringify({
          email: form.get('email'),
          password: form.get('password'),
        }),
      })
      navigate(session.user.mustChangePassword ? '/change-password' : '/portal', { replace: true })
    } catch (requestError: unknown) {
      setError(requestError instanceof Error ? requestError.message : 'Login failed.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="account-church-background flex min-h-screen items-center bg-[#07182d] px-4">
      <form onSubmit={submit} className="mx-auto grid w-full max-w-md gap-4 rounded-2xl border border-[#dce1e9] bg-[#f3f7fb] p-6 shadow-[0_20px_60px_rgba(3,15,29,.28)]">
        <h1 className="text-2xl font-bold">Log in to your learner account</h1>
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <label className="grid gap-2 text-sm font-bold">
          Email
          <input name="email" type="email" autoComplete="email" required maxLength={254} className="min-h-11 rounded-lg border px-3" />
        </label>
        <label className="grid gap-2 text-sm font-bold">
          Password
          <input name="password" type="password" autoComplete="current-password" required maxLength={72} className="min-h-11 rounded-lg border px-3" />
        </label>
        <button disabled={busy} className="min-h-11 rounded-lg bg-[#172944] font-bold text-white disabled:opacity-60">
          {busy ? 'Logging in…' : 'Log in'}
        </button>
        <p className="text-center text-sm text-[#536077]">
          New here? <Link to="/signup" className="font-semibold text-[#294765] underline">Create an account</Link>
        </p>
        <Link to="/" className="text-center text-sm text-[#536077] underline">Back to home</Link>
      </form>
    </main>
  )
}
