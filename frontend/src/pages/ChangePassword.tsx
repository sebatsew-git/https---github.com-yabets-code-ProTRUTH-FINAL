import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api/client'

export default function ChangePassword() {
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    const form = new FormData(event.currentTarget)
    const newPassword = String(form.get('newPassword') || '')
    if (newPassword !== form.get('confirmPassword')) {
      setError('New passwords do not match.')
      return
    }

    setBusy(true)
    try {
      await api('/auth/learner/change-password', {
        method: 'POST',
        body: JSON.stringify({
          currentPassword: form.get('currentPassword'),
          newPassword,
        }),
      })
      navigate('/portal', { replace: true })
    } catch (requestError: unknown) {
      setError(requestError instanceof Error ? requestError.message : 'Could not change your password.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="account-church-background flex min-h-screen items-center bg-[#07182d] px-4 py-8">
      <form onSubmit={submit} className="mx-auto grid w-full max-w-md gap-4 rounded-2xl border border-[#dce1e9] bg-[#f3f7fb] p-6 shadow-[0_20px_60px_rgba(3,15,29,.28)]">
        <div>
          <h1 className="text-2xl font-bold">Set your password</h1>
          <p className="mt-2 text-sm leading-6 text-[#536077]">Enter your temporary password, then choose a new password to continue.</p>
        </div>
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <label className="grid gap-2 text-sm font-bold">
          Current or temporary password
          <input name="currentPassword" type="password" autoComplete="current-password" required maxLength={72} className="min-h-11 rounded-lg border px-3" />
        </label>
        <label className="grid gap-2 text-sm font-bold">
          New password
          <input name="newPassword" type="password" autoComplete="new-password" required minLength={12} maxLength={72} className="min-h-11 rounded-lg border px-3" />
          <span className="font-normal text-[#536077]">Use 12–72 characters.</span>
        </label>
        <label className="grid gap-2 text-sm font-bold">
          Confirm new password
          <input name="confirmPassword" type="password" autoComplete="new-password" required minLength={12} maxLength={72} className="min-h-11 rounded-lg border px-3" />
        </label>
        <button disabled={busy} className="min-h-11 rounded-lg bg-[#172944] font-bold text-white disabled:opacity-60">
          {busy ? 'Saving…' : 'Save new password'}
        </button>
        <Link to="/login" className="text-center text-sm text-[#536077] underline">Return to login</Link>
      </form>
    </main>
  )
}
