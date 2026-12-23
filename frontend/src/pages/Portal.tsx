import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api/client'
import LearningPortal from '../components/learning-portal/LearningPortal'

type LearnerAccess = {
  user: { id: number; name: string; email: string; mustChangePassword: boolean }
  roles: string[]
  permissions: string[]
}

export default function Portal() {
  const navigate = useNavigate()
  const [access, setAccess] = useState<LearnerAccess | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    api<LearnerAccess>('/auth/learner/session')
      .then((session) => {
        if (!active) return
        if (session.user.mustChangePassword) {
          navigate('/change-password', { replace: true })
          return
        }
        setAccess(session)
      })
      .catch((sessionError: unknown) => {
        if (!active) return
        const message = sessionError instanceof Error ? sessionError.message : 'Could not verify your account.'
        if (message === 'Authentication required.' || message === 'Your session has expired.') {
          navigate('/login', { replace: true, state: { from: '/portal' } })
          return
        }
        setError(message)
      })
    return () => { active = false }
  }, [navigate])

  if (!access) {
    return (
      <main className="mx-auto flex min-h-screen max-w-lg flex-col items-center justify-center px-4 text-center">
        {error ? (
          <>
            <h1 className="text-2xl font-bold">Unable to verify access</h1>
            <p role="alert" className="mt-3 text-[#536077]">{error}</p>
            <Link to="/" className="mt-5 font-semibold text-[#294765] underline">Back to home</Link>
          </>
        ) : (
          <p role="status" className="text-[#536077]">Verifying your account…</p>
        )}
      </main>
    )
  }

  return <LearningPortal initialTime={Date.now()} access={access} />
}
