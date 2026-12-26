import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api/client'

type LearnerSession = { user: { id: number; name: string; email: string } }

export default function SignUp() {
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setBusy(true)
    const form = new FormData(event.currentTarget)
    const password = String(form.get('password') || '')
    if (password !== form.get('confirmPassword')) {
      setError('Passwords do not match.')
      setBusy(false)
      return
    }
    try {
      await api<LearnerSession>('/auth/signup', {
        method: 'POST',
        body: JSON.stringify({
          name: form.get('name'),
          email: form.get('email'),
          password,
        }),
      })
      navigate('/portal')
    } catch (requestError: unknown) {
      setError(requestError instanceof Error ? requestError.message : 'Account creation failed.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="account-church-background flex min-h-screen items-center bg-[#07182d] px-4 py-8">
      <form onSubmit={submit} className="mx-auto grid w-full max-w-md gap-4 rounded-2xl border border-[#dce1e9] bg-[#f3f7fb] p-6 shadow-[0_20px_60px_rgba(3,15,29,.28)]">
        <h1 className="text-2xl font-bold">Create your learner account</h1>
        <p className="text-sm leading-6 text-[#536077]">Join Pro TRUTH to begin learning and save your progress.</p>
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <label className="grid gap-2 text-sm font-bold">
          Name
          <input name="name" autoComplete="name" required maxLength={100} className="min-h-11 rounded-lg border px-3" />
        </label>
        <label className="grid gap-2 text-sm font-bold">
          Email
          <input name="email" type="email" autoComplete="email" required maxLength={254} className="min-h-11 rounded-lg border px-3" />
        </label>
        <label className="grid gap-2 text-sm font-bold">
          Password
          <input name="password" type="password" autoComplete="new-password" required minLength={8} maxLength={72} className="min-h-11 rounded-lg border px-3" />
          <span className="font-normal text-[#536077]">Use 8–72 characters.</span>
        </label>
        <label className="grid gap-2 text-sm font-bold">
          Confirm password
          <input name="confirmPassword" type="password" autoComplete="new-password" required minLength={8} maxLength={72} className="min-h-11 rounded-lg border px-3" />
        </label>
        <button disabled={busy} className="min-h-11 rounded-lg bg-[#172944] font-bold text-white disabled:opacity-60">
          {busy ? 'Creating account…' : 'Sign up'}
        </button>
        <p className="text-center text-sm text-[#536077]">
          Already have an account? <Link to="/login" className="font-semibold text-[#294765] underline">Log in</Link>
        </p>
        <Link to="/" className="text-center text-sm text-[#536077] underline">Back to home</Link>
      </form>
    </main>
  )
}
