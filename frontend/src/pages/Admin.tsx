import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api/client'

type AdminSession = { admin: { id: number; email: string } }

export default function Admin() {
  const navigate = useNavigate()
  const [admin, setAdmin] = useState<AdminSession['admin'] | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    api<AdminSession>('/auth/session')
      .then((session) => {
        if (active) setAdmin(session.admin)
      })
      .catch((sessionError: unknown) => {
        if (!active) return
        const message = sessionError instanceof Error ? sessionError.message : 'Could not verify administrator access.'
        if (message === 'Not signed in.' || message === 'Session expired.') {
          navigate('/admin/login', { replace: true })
          return
        }
        setError(message)
      })
    return () => { active = false }
  }, [navigate])

  if (!admin) {
    return (
      <main className="mx-auto flex min-h-screen max-w-lg flex-col items-center justify-center px-4 text-center">
        {error ? <><h1 className="text-2xl font-bold">Unable to verify access</h1><p role="alert" className="mt-3 text-[#536077]">{error}</p><Link to="/" className="mt-5 font-semibold text-[#294765] underline">Back to home</Link></> : <p role="status" className="text-[#536077]">Verifying administrator access…</p>}
      </main>
    )
  }

  return (
    <main className="mx-auto max-w-5xl p-6">
      <h1 className="text-3xl font-bold">Admin dashboard</h1>
      <p className="mt-2 text-[#536077]">Signed in as {admin.email}. Manage folders, media, tags, and administrators from the Express API.</p>
    </main>
  )
}
